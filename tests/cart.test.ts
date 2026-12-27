import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCart } from '../lib/cart';
const item = { id: 'a', name: 'Fish', slug: 'neon-tetra', price: 45, quantity: 2, image: '/placeholder.svg' };

test('stored carts recover from malformed or untrusted data', () => {
  for (const raw of ['oops', '{}', 'null', '[null]', '[true]']) assert.deepEqual(parseCart(raw), []);
  assert.deepEqual(parseCart(JSON.stringify([item])), [item]);
  for (const change of [{price:-1},{price:'45'},{quantity:0},{quantity:1.5},{quantity:1000},{slug:'../admin'}]) {
    assert.deepEqual(parseCart(JSON.stringify([{...item,...change}])), []);
  }
});
