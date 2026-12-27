import test from "node:test";
import assert from "node:assert/strict";
import { categoryLabel, CATEGORIES } from "../app/data/categories";
import { parseCatalogParams, catalogHref, searchPattern, PAGE_SIZE } from "../lib/catalog";

test("standard labels preserve existing catalog values and canonical category URLs", () => {
  assert.equal(categoryLabel("Plant"), "Aquatic Plants");
  assert.deepEqual(Object.keys(CATEGORIES), ["Fish", "Plant", "Food", "Accessories", "Others"]);
  const filters = parseCatalogParams({ category: "aquatic-plants", subcategory: "low-tech" });
  assert.equal(filters.activeCategory, "Plant");
  assert.equal(filters.activeSubcategory, "Low Tech");
  assert.equal(catalogHref(filters), "/shop?category=plant&subcategory=low-tech");
});
test("category filters are scoped, existing legacy subcategory links work", () => {
  assert.equal(parseCatalogParams({ category: "plant", subcategory: "betta" }).activeSubcategory, undefined);
  assert.equal(parseCatalogParams({ category: "fish", subcategory: "chikc-lids" }).activeSubcategory, "Cichlids");
  assert.equal(parseCatalogParams({ subcategory: "betta" }).activeSubcategory, "Betta");
});
test("search, sort and pagination produce stable shareable URLs", () => {
  const filters = parseCatalogParams({ category: "fish", q: "  betta  ", sort: "price-low", page: "2" });
  assert.equal(catalogHref(filters, { page: 3 }), "/shop?category=fish&q=betta&sort=price-low&page=3");
  assert.equal(parseCatalogParams({ page: "-1" }).page, 1);
  assert.equal(parseCatalogParams({ sort: "__proto__", page: "1e9" }).sort, "newest");
  assert.equal(parseCatalogParams({ page: "99999999" }).page, 10000);
  assert.equal(parseCatalogParams({ q: "a".repeat(200) }).q.length, 100);
  assert.equal(PAGE_SIZE, 24);
  assert.equal(searchPattern("50%_"), "%50\\%\\_%");
});
