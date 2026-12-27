import { CATEGORIES, CATEGORY_SLUGS, subcategorySlug, categoryLabel } from "../app/data/categories";

export const PAGE_SIZE = 24;
export const CATALOG_CARD_FIELDS = "id,name,slug,price,image_urls,category,subcategory";
export const CATALOG_FIELDS = `${CATALOG_CARD_FIELDS},description` as const;
export const SORT_OPTIONS = {
  newest: "Newest",
  "price-low": "Price: low to high",
  "price-high": "Price: high to low",
  name: "Name: A–Z",
} as const;
type Sort = keyof typeof SORT_OPTIONS;
export type CatalogParams = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => typeof value === "string" ? value : undefined;

export function parseCatalogParams(params: CatalogParams) {
  const category = first(params.category)?.toLowerCase();
  const activeCategory = Object.keys(CATEGORY_SLUGS).find(key =>
    CATEGORY_SLUGS[key] === category || categoryLabel(key).toLowerCase().replace(/\s+/g, "-") === category);
  const sub = first(params.subcategory)?.toLowerCase().replace(/^chikc-lids$/, "cichlids");
  // A subcategory of another category must never silently filter the current category.
  const options = activeCategory ? CATEGORIES[activeCategory] : Object.values(CATEGORIES).flat();
  const activeSubcategory = options.find(value => subcategorySlug(value) === sub);
  const rawSort = first(params.sort);
  const sort = rawSort && Object.hasOwn(SORT_OPTIONS, rawSort) ? rawSort as Sort : "newest";
  const q = (first(params.q) ?? "").trim().slice(0, 100);
  const rawPage = first(params.page) ?? "1";
  const page = /^\d+$/.test(rawPage) ? Math.max(1, Math.min(10000, Number(rawPage))) : 1;
  return { activeCategory, activeSubcategory, q, sort, page };
}

export type CatalogFilters = ReturnType<typeof parseCatalogParams>;
export function catalogHref(filters: CatalogFilters, changes: Partial<CatalogFilters> = {}) {
  const { activeCategory, activeSubcategory, q, sort, page } = { ...filters, ...changes };
  const params = new URLSearchParams();
  if (activeCategory) params.set("category", CATEGORY_SLUGS[activeCategory]);
  if (activeSubcategory) params.set("subcategory", subcategorySlug(activeSubcategory));
  if (q) params.set("q", q);
  if (sort !== "newest") params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/shop?${query}` : "/shop";
}

export function searchPattern(query: string) {
  // PostgREST accepts * as a wildcard alias. Treat user wildcards as literal text.
  return `%${query.replace(/[\\%_*]/g, char => "\\" + char)}%`;
}
