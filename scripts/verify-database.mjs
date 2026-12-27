import assert from 'node:assert/strict';
import { database } from './database.mjs';
const client = database();
try {
  await client.connect();
  await client.query('BEGIN');
  const before = (await client.query('select count(*)::int as count from public.products')).rows[0].count;
  const id = (await client.query('select id from auth.users limit 1')).rows[0]?.id;
  assert.ok(id, 'An existing user is required for the rolled-back role test');
  const denied = async query => {
    await client.query('SAVEPOINT denied_write');
    let rejected = false;
    try { await client.query(query); } catch (error) { rejected = error.code === '42501'; }
    await client.query('ROLLBACK TO SAVEPOINT denied_write');
    assert.equal(rejected, true, 'Unauthorized operation must be denied');
  };
  await client.query('SET LOCAL ROLE anon');
  assert.equal((await client.query('select count(*)::int as count from public.products')).rows[0].count, before);
  await denied("insert into public.products(name,slug,price,description) values('Security test','security-test',1,'Rolled back')");
  await denied('update public.products set price=price where false');
  await denied('delete from public.products where false');
  await client.query('RESET ROLE');
  await client.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({sub:id,role:'authenticated',user_metadata:{role:'admin'}})]);
  await client.query('SET LOCAL ROLE authenticated');
  assert.equal((await client.query('select public.is_store_admin() as allowed')).rows[0].allowed, false);
  await denied("insert into public.products(name,slug,price,description) values('Security test','security-test',1,'Rolled back')");
  await denied("insert into storage.objects(bucket_id,name) values('products','unauthorized.webp')");
  await denied(`insert into public.store_admins(user_id) values('${id}')`);
  assert.equal((await client.query('select public.consume_admin_upload_quota() as allowed')).rows[0].allowed, false);
  await client.query('RESET ROLE');
  await client.query('insert into public.store_admins(user_id) values($1) on conflict do nothing',[id]);
  await client.query('SET LOCAL ROLE authenticated');
  assert.equal((await client.query('select public.is_store_admin() as allowed')).rows[0].allowed, true);
  const slug = `security-test-${Date.now()}`;
  await client.query('insert into public.products(name,slug,price,description) values($1,$2,1,$3)', ['Security test',slug,'Rolled back']);
  assert.equal((await client.query('update public.products set price=2 where slug=$1',[slug])).rowCount,1);
  assert.equal((await client.query('delete from public.products where slug=$1',[slug])).rowCount,1);
  for (let i=0;i<20;i++) assert.equal((await client.query('select public.consume_admin_upload_quota() as allowed')).rows[0].allowed,true);
  assert.equal((await client.query('select public.consume_admin_upload_quota() as allowed')).rows[0].allowed,false);
  await client.query('ROLLBACK');
  assert.equal((await client.query('select count(*)::int as count from public.products')).rows[0].count,before);
  console.log('PASS: public reads; anonymous writes denied; customer writes and self-promotion denied; admin CRUD allowed; shared upload quota enforced. All test changes rolled back.');
} catch(error) {
  await client.query('ROLLBACK').catch(()=>{});
  console.error('Database verification failed:',error.code || error.message);
  process.exitCode=1;
} finally { await client.end(); }
