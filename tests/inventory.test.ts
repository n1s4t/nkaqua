import test from "node:test";
import assert from "node:assert/strict";
import { inventoryResults, productSlug } from "../lib/inventory";
const products = [
  { name: "Red Betta", slug: "red-betta", category: "Fish", price: 350, image_urls: ["fish.jpg"] },
  { name: "Fern", slug: "green-leaf", category: "Plant", price: 100, image_urls: null },
];
test("inventory searches names or slugs, filters missing photos, and keeps original ordering", () => {
  assert.deepEqual(inventoryResults(products, " BeTTA ", "Fish", "name"), [products[0]]);
  assert.deepEqual(inventoryResults(products, "leaf", "missing", "low"), [products[1]]);
  assert.deepEqual(inventoryResults(products, "red", "Plant", "high"), []);
  assert.equal(inventoryResults(products, "", "", "low")[0].price, 100);
  assert.equal(products[0].price, 350);
});
test("suggested slugs match the catalog format", () => {
  assert.equal(productSlug("  Betta & Guppy -- 2! "), "betta-guppy-2");
  assert.equal(productSlug("a".repeat(200)).length, 160);
});
