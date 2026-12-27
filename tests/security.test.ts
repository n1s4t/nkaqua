import test from 'node:test';
import assert from 'node:assert/strict';
import { safeReturnPath, isSameOrigin, validUploadLength, MAX_UPLOAD_BYTES, readBoundedBody } from '../lib/security';

test('login redirects stay on the site', () => {
  assert.equal(safeReturnPath('/admin'), '/admin');
  assert.equal(safeReturnPath('/shop?category=fish'), '/shop?category=fish');
  for (const target of [null, '', '//example.com', 'https://example.com', '/\\example.com', '/\n/example.com']) {
    assert.equal(safeReturnPath(target), '/');
  }
});
test('state-changing uploads require the same origin', () => {
  assert.equal(isSameOrigin(new Request('https://nkaqua.vercel.app/api/upload', { headers: { origin: 'https://nkaqua.vercel.app' } })), true);
  for (const origin of ['https://other.example', 'null', 'https://nkaqua.vercel.app.evil.example']) {
    assert.equal(isSameOrigin(new Request('https://nkaqua.vercel.app/api/upload', { headers: { origin } })), false);
  }
  assert.equal(isSameOrigin(new Request('https://nkaqua.vercel.app/api/upload')), false);
  assert.equal(isSameOrigin(new Request('http://localhost:3100/api/upload', { headers: { host: '127.0.0.1:3100', origin: 'http://127.0.0.1:3100' } })), true);
  assert.equal(isSameOrigin(new Request('http://localhost:3100/api/upload', { headers: { host: '127.0.0.1:3100', origin: 'http://localhost:3100' } })), false);
});
test('upload request sizes are bounded before parsing', () => {
  assert.equal(validUploadLength(String(MAX_UPLOAD_BYTES)), true);
  for (const length of [null, '', '0', '-1', 'NaN', '1e6', String(MAX_UPLOAD_BYTES+1)]) assert.equal(validUploadLength(length), false);
});

test('actual upload bodies are bounded independently of headers', async () => {
  const request = new Request('https://example.com', { method: 'POST', body: '1234', headers: { 'content-length': '1' } });
  assert.equal(await readBoundedBody(request, 3), null);
  const valid = new Request('https://example.com', { method: 'POST', body: '1234' });
  assert.equal(new TextDecoder().decode((await readBoundedBody(valid, 4))!), '1234');
});
