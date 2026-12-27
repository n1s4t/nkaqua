export const dynamic = "force-dynamic";

import Link from "next/link";
import VideoHero from "./components/VideoHero";
import { cachedCatalogRead } from "@/lib/redis-cache";
import { supabase } from "@/lib/supabase";
import { CATALOG_CARD_FIELDS } from "@/lib/catalog";
import CategoryLinks from "./components/CategoryLinks";
import ProductGrid from "./components/ProductGrid";
import { ArrowRight } from "lucide-react";

export default async function Home() {
  const { data: products, error } = await cachedCatalogRead(["home"], () => supabase
    .from("products")
    .select(CATALOG_CARD_FIELDS)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(8));

  return (
    <>
      <VideoHero />
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <section id="categories" aria-labelledby="categories-heading" className="mb-10">
          <h2 id="categories-heading" className="mb-4 text-2xl font-semibold text-foreground">Shop by category</h2>
          <CategoryLinks />
        </section>

        <section aria-labelledby="arrivals-heading" className="mb-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="arrivals-heading" className="text-2xl font-semibold text-foreground">New arrivals</h2>
            <Link href="/shop" className="inline-flex items-center gap-1 text-accent hover:underline font-medium">View all <ArrowRight aria-hidden="true" className="size-4" /></Link>
          </div>
          {error ? <p className="rounded-xl border border-border bg-surface p-5 text-muted">Products are temporarily unavailable. Please try again shortly.</p> : <ProductGrid products={products ?? []} />}
        </section>
      </div>
    </>
  );
}
