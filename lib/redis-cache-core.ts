import { createHash, randomUUID } from "node:crypto";

export const CATALOG_CACHE_TTL = 60;
const MAX_CACHE_BYTES = 256 * 1024;
const REDIS_TIMEOUT_MS = 350;

type ReadResult<T, E> = { data: T | null; error: E | null };
type RedisConfig = { url: string; token: string; namespace: string };

export function redisCatalogConfig(env: Record<string, string | undefined>): RedisConfig | null {
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  const rawUrl = env.UPSTASH_REDIS_REST_URL;
  if (!rawUrl || !token || !env.NEXT_PUBLIC_SUPABASE_URL) return null;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || url.pathname !== "/") return null;
    const scope = createHash("sha256")
      .update(JSON.stringify([env.NEXT_PUBLIC_SUPABASE_URL, env.VERCEL_ENV ?? "development", env.REDIS_CACHE_NAMESPACE ?? "default"]))
      .digest("hex").slice(0, 24);
    return { url: url.origin, token, namespace: `nkaqua:catalog:v1:${scope}` };
  } catch {
    return null;
  }
}

export function createCatalogCache(config: RedisConfig | null, request: typeof fetch = fetch) {
  const versionKey = `${config?.namespace}:version`;
  let retryAfter = 0;
  async function command(args: string[]): Promise<unknown> {
    if (!config) throw new Error("Redis not configured");
    const response = await request(config.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error("Redis unavailable");
    const payload = await response.json();
    if (!payload || typeof payload !== "object" || payload.error || !Object.hasOwn(payload, "result")) {
      throw new Error("Invalid Redis response");
    }
    return payload.result;
  }

  async function read<T, E>(parts: readonly unknown[], loader: () => PromiseLike<ReadResult<T, E>>, enabled = true): Promise<ReadResult<T, E>> {
    if (!config || !enabled || Date.now() < retryAfter) return await loader();
    const hash = createHash("sha256").update(JSON.stringify(parts)).digest("hex");
    const key = `${config.namespace}:data:${hash}`;
    let version: string;
    try {
      // One round trip per hit; the generation prevents serving data from an in-flight
      // read that started before an administrator invalidated the catalog.
      const result = await command(["MGET", versionKey, key]);
      if (!Array.isArray(result) || result.length !== 2 ||
          (result[0] !== null && typeof result[0] !== "string")) throw new Error("Invalid Redis result");
      version = result[0] ?? "0";
      if (typeof result[1] === "string" && Buffer.byteLength(result[1]) <= MAX_CACHE_BYTES) {
        try {
          const entry = JSON.parse(result[1]);
          if (entry && entry.version === version && entry.data != null && typeof entry.data === "object") {
            return { data: entry.data as T, error: null };
          }
        } catch { /* Corrupt cache entries are misses. */ }
      }
    } catch {
      retryAfter = Date.now() + 10_000;
      return await loader();
    }

    const started = Date.now();
    const result = await loader();
    // Errors and missing individual products are never cached. Empty arrays are valid.
    if (!result.error && result.data != null) {
      try {
        const value = JSON.stringify({ version, data: result.data });
        const seconds = CATALOG_CACHE_TTL - Math.ceil((Date.now() - started) / 1000);
        if (seconds > 0 && Buffer.byteLength(value) <= MAX_CACHE_BYTES) {
          await command(["SET", key, value, "EX", String(seconds)]);
        }
      } catch {
        retryAfter = Date.now() + 10_000;
      }
    }
    return result;
  }

  async function invalidate(): Promise<boolean> {
    if (!config) return true;
    try {
      return await command(["SET", versionKey, randomUUID()]) === "OK";
    } catch {
      return false;
    }
  }

  return { read, invalidate };
}
