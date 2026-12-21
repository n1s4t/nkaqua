import { database } from './database.mjs';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const client = database();
try {
  await client.connect();
  const before = await client.query("select * from pg_policies where (schemaname='public' and tablename='products') or (schemaname='storage' and tablename='objects')");
  mkdirSync('.work', { recursive: true });
  if (!existsSync('.work/database-policies-before.json')) writeFileSync('.work/database-policies-before.json', JSON.stringify(before.rows, null, 2), { flag: 'wx' });
  const sql = readFileSync('supabase/migrations/20261221_secure_store.sql', 'utf8');
  await client.query(sql.replace(/COMMIT;\s*$/, ''));
  const count = await client.query('select count(*)::int as count from public.products');
  const privileges = await client.query("select has_table_privilege('anon','public.products','INSERT') as anon_insert,has_table_privilege('anon','public.products','UPDATE') as anon_update,has_table_privilege('anon','public.products','DELETE') as anon_delete");
  if (Object.values(privileges.rows[0]).some(Boolean)) throw new Error('Public write privileges remain');
  await client.query('COMMIT');
  console.log(JSON.stringify({ migration: 'applied', productsPreserved: count.rows[0].count, anonymousWrites: privileges.rows[0] }));
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  console.error('Migration failed:', error.code, error.message);
  process.exitCode=1;
} finally { await client.end(); }
