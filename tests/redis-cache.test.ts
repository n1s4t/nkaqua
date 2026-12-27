import assert from "node:assert/strict";
import test from "node:test";
import { CATALOG_CACHE_TTL, createCatalogCache, redisCatalogConfig } from "../lib/redis-cache-core";

const env = {
  UPSTASH_REDIS_REST_URL: "https://redis.example.test",
  UPSTASH_REDIS_REST_TOKEN: "test-token",
  NEXT_PUBLIC_SUPABASE_URL: "https://database.example.test",
  VERCEL_ENV: "preview",
};
const config = redisCatalogConfig(env)!;
const product = (price: number) => ({ data: [{ id: "one", price }], error: null });

function mockRedis() {
  let now = 0;
  const values = new Map<string, { value: string; expires: number }>();
  const commands: string[][] = [];
  const request: typeof fetch = async (url, init) => {
    assert.equal(url, config.url);
    assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer test-token");
    assert.equal(init?.cache, "no-store");
    assert.equal(init?.redirect, "error");
    assert.ok(init?.signal);
    const args = JSON.parse(init?.body as string) as string[];
    commands.push(args);
    let result: unknown;
    if (args[0] === "MGET") {
      result = args.slice(1).map(key => {
        const entry = values.get(key);
        return entry && entry.expires > now ? entry.value : null;
      });
    } else if (args[0] === "SET") {
      values.set(args[1], { value: args[2], expires: args[3] === "EX" ? now + Number(args[4]) : Infinity });
      result = "OK";
    } else throw Error("Unexpected command");
    return Response.json({ result });
  };
  return { request, commands, values, advance: (seconds: number) => { now += seconds; } };
}

test("Redis is optional, HTTPS-only and namespaced per database and environment", async () => {
  assert.equal(redisCatalogConfig({}), null);
  assert.equal(redisCatalogConfig({ ...env, UPSTASH_REDIS_REST_URL: "http://redis.example.test" }), null);
  assert.equal(redisCatalogConfig({ ...env, UPSTASH_REDIS_REST_URL: "https://redis.example.test/path" }), null);
  assert.notEqual(redisCatalogConfig({ ...env, VERCEL_ENV: "production" })?.namespace, config.namespace);
  assert.notEqual(redisCatalogConfig({ ...env, NEXT_PUBLIC_SUPABASE_URL: "https://different.test" })?.namespace, config.namespace);
  const redis = mockRedis();
  const cache = createCatalogCache(null, redis.request);
  assert.deepEqual(await cache.read(["home"], async () => product(20)), product(20));
  assert.equal(await cache.invalidate(), true);
  assert.equal(redis.commands.length, 0);
});

test("a public catalog hit across instances avoids a database read, then expires", async () => {
  const redis = mockRedis();
  const cache = createCatalogCache(config, redis.request);
  let reads = 0;
  const load = async () => product(++reads);
  assert.deepEqual(await cache.read(["home"], load), product(1));
  assert.deepEqual(await createCatalogCache(config, redis.request).read(["home"], load), product(1));
  assert.equal(reads, 1);
  assert.equal(redis.commands[2][0], "MGET");
  assert.ok(Number(redis.commands[1][4]) <= CATALOG_CACHE_TTL);
  redis.advance(CATALOG_CACHE_TTL);
  assert.deepEqual(await cache.read(["home"], load), product(2));
});

test("invalidating after mutations refreshes lists, details, and related products", async () => {
  const redis = mockRedis();
  const cache = createCatalogCache(config, redis.request);
  const keys = [["home"], ["shop", "Fish", "Betta", "newest", 1], ["product", "one"], ["related", "Fish", "one"]];
  for (const key of keys) await cache.read(key, async () => product(10));
  assert.equal(await cache.invalidate(), true);
  for (const key of keys) assert.deepEqual(await cache.read(key, async () => product(30)), product(30));
});

test("an in-flight old read cannot repopulate the current generation", async () => {
  const redis = mockRedis();
  const cache = createCatalogCache(config, redis.request);
  let release!: () => void;
  let entered!: () => void;
  const started = new Promise<void>(resolve => { entered = resolve; });
  const gate = new Promise<void>(resolve => { release = resolve; });
  const pending = cache.read(["home"], async () => { entered(); await gate; return product(10); });
  await started;
  await cache.invalidate();
  release();
  await pending;
  assert.deepEqual(await cache.read(["home"], async () => product(20)), product(20));
});

test("search bypass, error, absent product and oversized data do not create cache entries", async () => {
  const redis = mockRedis();
  const cache = createCatalogCache(config, redis.request);
  await cache.read(["search"], async () => product(20), false);
  assert.equal(redis.commands.length, 0);
  const failure = { data: null, error: { message: "database unavailable" } };
  assert.deepEqual(await cache.read(["home"], async () => failure), failure);
  await cache.read(["product", "missing"], async () => ({ data: null, error: null }));
  await cache.read(["product", "oversized"], async () => ({ data: { description: "x".repeat(300_000) }, error: null }));
  assert.equal(redis.commands.filter(c => c[0] === "SET").length, 0);
  assert.deepEqual(await cache.read(["home"], async () => product(30)), product(30));
});

test("invalid cache JSON is ignored and replaced", async () => {
  const redis = mockRedis();
  const cache = createCatalogCache(config, redis.request);
  await cache.read(["home"], async () => product(10));
  const key = redis.commands[1][1];
  redis.values.set(key, { value: "{invalid", expires: 100 });
  assert.deepEqual(await cache.read(["home"], async () => product(20)), product(20));
});

test("Redis outage or timeout falls back to Supabase, and invalidation reports failure", async () => {
  let requests = 0;
  const unavailable: typeof fetch = async () => { requests++; return new Response(null, { status: 503 }); };
  const cache = createCatalogCache(config, unavailable);
  assert.deepEqual(await cache.read(["home"], async () => product(10)), product(10));
  assert.deepEqual(await cache.read(["home"], async () => product(20)), product(20));
  assert.equal(requests, 1);
  assert.equal(await cache.invalidate(), false);
  const timeout: typeof fetch = async (_, init) => {
    await new Promise((_, reject) => init?.signal?.addEventListener("abort", () => reject(new Error("timeout")), { once: true }));
    throw Error("unreachable");
  };
  // Keep the test event loop alive while the unref'ed AbortSignal timer runs.
  const timer = setTimeout(() => {}, 1000);
  try {
    assert.deepEqual(await createCatalogCache(config, timeout).read(["home"], async () => product(30)), product(30));
  } finally { clearTimeout(timer); }
});
