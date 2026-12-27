export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import { cachedCatalogRead } from "@/lib/redis-cache";
import { supabase } from "@/lib/supabase";
import { CATALOG_CARD_FIELDS } from "@/lib/catalog";
import CategoryLinks from "./components/CategoryLinks";
import ProductGrid from "./components/ProductGrid";
import { ArrowRight, MessageCircle } from "lucide-react";

export default async function Home() {
  const { data: products, error } = await cachedCatalogRead(["home"], () => supabase
    .from("products")
    .select(CATALOG_CARD_FIELDS)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(8));

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <section className="grid items-center gap-6 rounded-2xl border border-border bg-surface p-5 sm:p-8 lg:grid-cols-2 mt-5 mb-9">
        <div className="space-y-4">
          <p className="text-sm font-medium text-accent">Aquarium store · Bangladesh</p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">Bring your aquarium to life.</h1>
          <p className="text-muted max-w-lg">Shop live fish, aquatic plants, food and aquarium supplies in one place.</p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href="/shop" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-semibold text-on-primary hover:bg-primary-hover">Shop all products <ArrowRight className="size-4" aria-hidden="true" /></Link>
            <Link href="/contact" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-control-border px-4 py-2.5 text-foreground hover:bg-bg-elevated"><MessageCircle aria-hidden="true" className="size-4" /> Contact us</Link>
          </div>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-bg-elevated">
          <Image src="/fish-swimming.jpg" alt="Colorful fish swimming in an aquarium" fill preload quality={60} sizes="(max-width: 1023px) 90vw, 42vw" className="object-cover" />
        </div>
      </section>

      <section aria-labelledby="categories-heading" className="mb-10">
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
  );
}
