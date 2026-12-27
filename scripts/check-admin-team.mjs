// Optional local test from repository root. Install @electric-sql/pglite@0.6.4 with --no-save --package-lock=false. Uses only in-memory fixtures.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const run = async (sql) => (await db.query(sql)).rows;
const migration = readFileSync(
  "supabase/migrations/20261227_admin_team.sql",
  "utf8",
);
await db.exec(`create role anon;create role authenticated;create schema auth;
create function auth.uid() returns uuid language sql as $$select current_setting('test.id')::uuid$$;
create table auth.users(id uuid primary key,email varchar,email_confirmed_at timestamptz,deleted_at timestamptz,banned_until timestamptz,is_anonymous boolean default false);
insert into auth.users(id,email,email_confirmed_at) select ('00000000-0000-0000-0000-00000000000'||i)::uuid,i||'@example.test',case when i<3 then now() end from generate_series(1,3)i;`);
await db.exec(
  readFileSync("supabase/migrations/20261221_secure_store.sql", "utf8").split(
    "ALTER TABLE public.products",
  )[0] + "COMMIT;",
);
await assert.rejects(db.exec(migration), /Expected one/);
await db.exec(
  "rollback;insert into public.store_admins(user_id) select id from auth.users where email='1@example.test';",
);
await db.exec(migration);
const login = (i) =>
  db.exec(
    `set role authenticated;set test.id='00000000-0000-0000-0000-00000000000${i}'`,
  );
const team = (args) => run("select * from public.admin_team(" + args + ")");
await run("set role anon");
await assert.rejects(team("'list'"), { code: "42501" });
await login(2);
await assert.rejects(team("'add','2@example.test'"), { code: "42501" });
await login(1);
await assert.rejects(team("'add','3@example.test'"), { code: "P0002" });
const members = await team("'add',' 2@EXAMPLE.TEST '");
assert.deepEqual(
  members.map((m) => m.owner),
  [true, false],
);
await assert.rejects(team("'add','2@example.test'"), { code: "23505" });
const remove = (m) => team(`'remove',null,'${m.id}'`);
await assert.rejects(remove(members[0]), /cannot be removed/);
await login(2);
assert.equal((await run("select public.is_store_admin() as ok"))[0].ok, true);
await assert.rejects(team("'list'"), { code: "42501" });
await assert.rejects(team("'add','3@example.test'"), { code: "42501" });
await assert.rejects(remove(members[0]), { code: "42501" });
await login(1);
assert.equal((await remove(members[1])).length, 1);
await login(2);
assert.equal((await run("select public.is_store_admin() as ok"))[0].ok, false);
console.log(
  "PASS owner bootstrap, anon, customer, unverified, duplicate, delegated admin, owner protection, revocation",
);
await db.close();
