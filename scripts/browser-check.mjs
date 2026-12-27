import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createClient } from '@supabase/supabase-js';
import { database } from './database.mjs';
import sharp from 'sharp';

const base = process.env.TEST_BASE_URL || 'http://localhost:3100';
const service = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const db = database();
let browser, userId;
const uploadedPaths = [];
try {
  await db.connect();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  for (const path of ['/', '/shop', '/contact', '/privacy', '/robots.txt', '/sitemap.xml']) {
    const response = await page.goto(base+path);
    assert.equal(response.status(),200,path);
  }
  await page.goto(base+'/admin');
  await page.waitForURL('**/auth/login?next=/admin');
  let response = await context.request.post(base+'/api/upload', { headers: { origin: base }, multipart: { files: { name:'bad.png', mimeType:'image/png', buffer:Buffer.from('invalid') } } });
  assert.equal(response.status(),401,'anonymous upload denied');
  response = await context.request.post(base+'/api/upload', { headers: { origin:'https://other.example' }, data:'x' });
  assert.equal(response.status(),403,'cross-origin upload denied');

  const email = `security-check-${crypto.randomUUID()}@example.com`;
  const password = `${crypto.randomUUID()}Aa1!`;
  const created = await service.auth.admin.createUser({ email, password, email_confirm:true });
  if (created.error) throw new Error('Could not create temporary test account');
  userId = created.data.user.id;
  await page.getByRole('textbox',{name:'Email address'}).fill(email);
  await page.getByLabel('Password',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Sign In',exact:true}).click();
  await page.waitForURL('**/admin');
  await page.getByRole('heading',{name:'Administrator access required'}).waitFor();
  response = await context.request.post(base+'/api/upload',{headers:{origin:base},multipart:{files:{name:'bad.png',mimeType:'image/png',buffer:Buffer.from('invalid')}}});
  assert.equal(response.status(),403,'customer upload denied');
  await db.query('insert into public.store_admins(user_id) values($1)',[userId]);
  await page.reload();
  await page.getByRole('heading',{name:'AquaManager'}).waitFor();
  response = await context.request.post(base+'/api/upload',{headers:{origin:base},multipart:{files:{name:'bad.png',mimeType:'image/png',buffer:Buffer.from('invalid')}}});
  assert.equal(response.status(),400,'invalid image content rejected');
  const image = await sharp({create:{width:8,height:8,channels:3,background:'#008899'}}).png().toBuffer();
  response = await context.request.post(base+'/api/upload',{headers:{origin:base},multipart:{files:{name:'test.png',mimeType:'image/png',buffer:image}}});
  assert.equal(response.status(),200,'admin image upload succeeds');
  const result = await response.json();
  assert.equal(result.urls.length,1);
  const uploaded = new URL(result.urls[0]);
  uploadedPaths.push(uploaded.pathname.split('/object/public/products/')[1]);
  assert.ok(uploaded.pathname.endsWith('.webp'));
  const stored = await fetch(uploaded);
  assert.equal(stored.status,200);
  assert.match(stored.headers.get('content-type'),/image\/webp/);

  await page.goto(base+'/shop/neon-tetra');
  const productImage = page.getByAltText('Neon Tetra', { exact: true }).first();
  await productImage.evaluate(image => image.decode());
  assert.equal(await productImage.evaluate(image => image.currentSrc.includes('/placeholder.svg')), false, 'upstream product image must load, not silently fall back');
  await page.getByRole('button',{name:'Add to Cart',exact:true}).click();
  await page.goto(base+'/cart');
  await page.getByRole('heading',{name:'Neon Tetra',exact:true}).waitFor();
  await page.reload();
  await page.getByRole('heading',{name:'Neon Tetra',exact:true}).waitFor();
  await page.evaluate(()=>localStorage.setItem('nkaqua-cart','{"invalid":true}'));
  await page.reload();
  await page.getByRole('heading',{name:'Your cart is empty'}).waitFor();
  await page.goto(base+'/');
  for (const width of [1440,390,320]) {
    await page.setViewportSize({width,height:900});
    const overflow = await page.evaluate(()=>document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(overflow,false,`no horizontal overflow at ${width}px`);
  }
  const before = await page.locator('html').getAttribute('data-theme');
  const target = before === 'dark' ? 'light' : 'dark';
  await page.getByRole('button', {name: `Switch to ${target} theme`}).click();
  await page.waitForFunction(value => document.documentElement.dataset.theme === value && !document.documentElement.classList.contains('theme-reveal'), target);
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), target);
  assert.deepEqual(pageErrors,[]);
  console.log('PASS: public pages, protected admin, anonymous/customer upload denial, admin login, validated WebP upload, cart persistence/recovery, theme persistence, 3 responsive widths, no browser exceptions.');
} catch(error) {
  console.error('Browser checks failed:', error.message);
  process.exitCode=1;
} finally {
  if(uploadedPaths.length) {
    const {error}=await service.storage.from('products').remove(uploadedPaths);
    if(error) { console.error('Test upload cleanup failed'); process.exitCode=1; }
  }
  if(userId) {
    const {error}=await service.auth.admin.deleteUser(userId);
    if(error) { console.error('Test account cleanup failed'); process.exitCode=1; }
  }
  await browser?.close();
  await db.end();
}
