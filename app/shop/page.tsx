export const dynamic = "force-dynamic";

import { cachedCatalogRead } from "@/lib/redis-cache";
import { supabase } from "@/lib/supabase";
import ProductGrid from "@/app/components/ProductGrid";
import { CATEGORIES, CATEGORY_SLUGS, categoryLabel, subcategoryLabel } from "@/app/data/categories";
import { catalogHref, CATALOG_CARD_FIELDS, PAGE_SIZE, parseCatalogParams, searchPattern, SORT_OPTIONS, type CatalogParams } from "@/lib/catalog";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function ShopPage({ searchParams }: { searchParams: Promise<CatalogParams> }) {
  const filters = parseCatalogParams(await searchParams);
  const { activeCategory, activeSubcategory, q, sort, page } = filters;
  const from = (page - 1) * PAGE_SIZE;
  let query = supabase.from("products").select(CATALOG_CARD_FIELDS);
  if (activeCategory) query = query.eq("category", activeCategory);
  if (activeSubcategory) query = query.eq("subcategory", activeSubcategory);
  if (q) query = query.ilike("name", searchPattern(q));
  if (sort === "price-low" || sort === "price-high") query = query.order("price", { ascending: sort === "price-low" });
  else if (sort === "name") query = query.order("name", { ascending: true });
  else query = query.order("created_at", { ascending: false });
  // Read one extra row to know whether there is a next page without an expensive total count.
  const { data, error } = await cachedCatalogRead(["shop", activeCategory ?? "", activeSubcategory ?? "", sort, page],
    () => query.order("id", { ascending: false }).range(from, from + PAGE_SIZE),
    !q && page <= 3);
  const products = (data ?? []).slice(0, PAGE_SIZE);
  const hasNext = (data?.length ?? 0) > PAGE_SIZE;
  const label = activeSubcategory ? subcategoryLabel(activeSubcategory) : activeCategory ? categoryLabel(activeCategory) : "All products";
  const filterLink = (selected: boolean) => `inline-flex min-h-11 items-center rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${selected ? "border-accent bg-accent/10 text-accent" : "border-border bg-surface text-muted hover:text-foreground hover:border-control-border"}`;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-9">
      <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">{label}</h1>
      <nav aria-label="Product categories" className="mt-5 flex flex-wrap gap-2">
        <Link href={catalogHref(filters, { activeCategory: undefined, activeSubcategory: undefined, page: 1 })} aria-current={!activeCategory && !activeSubcategory ? "page" : undefined} prefetch={false} className={filterLink(!activeCategory && !activeSubcategory)}>All products</Link>
        {Object.keys(CATEGORIES).map(category => <Link key={category} href={catalogHref(filters, { activeCategory: category, activeSubcategory: undefined, page: 1 })} aria-current={activeCategory === category ? "page" : undefined} prefetch={false} className={filterLink(activeCategory === category)}>{categoryLabel(category)}</Link>)}
      </nav>
      {activeCategory && CATEGORIES[activeCategory].length > 1 && <nav aria-label="Subcategories" className="mt-3 flex flex-wrap items-center gap-2">
        <Link className={filterLink(!activeSubcategory)} aria-current={!activeSubcategory ? "page" : undefined} prefetch={false} href={catalogHref(filters, { activeSubcategory: undefined, page: 1 })}>All {categoryLabel(activeCategory).toLowerCase()}</Link>
        {CATEGORIES[activeCategory].map(sub => <Link key={sub} className={filterLink(activeSubcategory === sub)} aria-current={activeSubcategory === sub ? "page" : undefined} prefetch={false} href={catalogHref(filters, { activeSubcategory: sub, page: 1 })}>{subcategoryLabel(sub)}</Link>)}
      </nav>}
      <form method="get" action="/shop" className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 rounded-xl border border-border bg-surface p-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:p-4">
        {activeCategory && <input type="hidden" name="category" value={CATEGORY_SLUGS[activeCategory]} />}
        {activeSubcategory && <input type="hidden" name="subcategory" value={activeSubcategory.toLowerCase().replace(/\s+/g, "-")} />}
        <label className="col-span-2 sm:col-span-1 min-w-0 text-sm font-medium text-muted">Search products<input name="q" type="search" defaultValue={q} maxLength={100} placeholder="Search by product name" className="mt-1 block h-11 w-full rounded-lg border border-control-border bg-bg-soft px-3 text-base text-foreground" /></label>
        <label className="text-sm font-medium text-muted">Sort by<select name="sort" defaultValue={sort} className="mt-1 block h-11 w-full rounded-lg border border-control-border bg-bg-soft px-3 text-base text-foreground">{Object.entries(SORT_OPTIONS).map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select></label>
        <button type="submit" className="inline-flex h-11 justify-center items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover"><Search aria-hidden="true" className="size-4" /> Apply</button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2 my-5">
        <p className="text-sm text-muted">{error ? "Catalog unavailable" : products.length ? `Showing ${from + 1}–${from + products.length}${q ? ` for “${q}”` : ""}` : "No matching products"}</p>
        {(q || activeCategory || activeSubcategory || sort !== "newest") && <Link href="/shop" className="inline-flex items-center min-h-11 text-sm text-accent hover:underline">Clear filters</Link>}
      </div>
      {error ? <div role="status" className="rounded-xl border border-border bg-surface p-8 text-center text-muted">We couldn&apos;t load products. <a className="underline" href={catalogHref(filters)}>Try again</a></div> : <ProductGrid products={products} query={catalogHref(filters).slice("/shop".length)} />}
      {!error && (page > 1 || hasNext) && <nav aria-label="Catalog pagination" className="mt-8 flex items-center justify-center gap-3">
        {page > 1 && <Link href={catalogHref(filters, { page: page - 1 })} prefetch={false} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-control-border px-4 text-foreground hover:bg-bg-elevated"><ChevronLeft className="size-4" aria-hidden="true" /> Previous</Link>}
        <span className="text-sm text-muted">Page {page}</span>
        {hasNext && page < 10000 && <Link href={catalogHref(filters, { page: page + 1 })} prefetch={false} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-control-border px-4 text-foreground hover:bg-bg-elevated">Next <ChevronRight className="size-4" aria-hidden="true" /></Link>}
      </nav>}
    </section>
  );
}
