export const dynamic = "force-dynamic";

import { cachedCatalogRead } from "@/lib/redis-cache";
import { cache } from "react";
import type { PostgrestError } from "@supabase/supabase-js";
import { CATALOG_FIELDS, catalogHref, parseCatalogParams, type CatalogParams } from "@/lib/catalog";
import { categoryLabel, subcategoryLabel } from "@/app/data/categories";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { notFound } from "next/navigation";
import ImageGallery from "@/app/components/ImageGallery";
import PurchaseOptions from "@/app/components/WhatsAppButton";

import SafeImage from "@/app/components/SafeImage";
import { siteUrl } from "@/lib/site";
import { Metadata } from "next";
import { Fish, Tag, ArrowLeft } from "lucide-react";

type ProductDetails = {
  id: string;
  name: string;
  slug: string;
  price: number;
  description: string;
  image_urls: string[];
  category: string | null;
  subcategory: string | null;
};

// React shares this catalog read between the page and metadata for the same request.
const getProduct = cache(async (slug: string) => cachedCatalogRead<ProductDetails, PostgrestError>(["product", slug],
  () => supabase.from("products").select(CATALOG_FIELDS).eq("slug", slug).maybeSingle(),
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 160));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { data: product } = await getProduct(slug.toLowerCase());

  return {
    alternates: product ? { canonical: `/shop/${product.slug}` } : undefined,
    title: product ? `${product.name} | NK Aqua` : "Fish Product",
    description: product?.description || "Premium aquarium fish",
  };
}

export default async function ProductPage({
  params, searchParams,
}: {
  searchParams: Promise<CatalogParams>;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const { data: product, error } = await getProduct(slug.toLowerCase());

  if (error || !product) {
    notFound();
  }

  const back = catalogHref(parseCatalogParams(await searchParams));
  const images = product.image_urls || [];
  const baseUrl = siteUrl;
  const productUrl = `${baseUrl}/shop/${product.slug}`;

  const { data: relatedProducts } = product.category ? await cachedCatalogRead(["related", product.category, product.id], () => supabase
    .from("products")
    .select("id, name, slug, price, image_urls")
    .eq("category", product.category)
    .neq("id", product.id)
    .limit(4)) : { data: [] };

  return (
    <section className="min-h-screen bg-[var(--bg)] py-5 px-4 md:py-10">
      <div className="max-w-7xl mx-auto">
        <Link
          href={back}
          className="inline-flex items-center gap-2 text-muted hover:text-[var(--accent)] transition mb-8 group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition" /> {back === "/shop" ? "Back to all products" : "Back to results"}
        </Link>

        <div className="glass-card rounded-3xl overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-6 p-4 md:p-8">
            <div>
              <ImageGallery images={images} productName={product.name} />
            </div>

            <div className="flex flex-col space-y-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-foreground">{product.name}</h1>
              </div>

              {product.category && (
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-[var(--accent)]" />
                  <span className="text-sm text-foreground">
                    {categoryLabel(product.category)}
                    {product.subcategory && ` › ${subcategoryLabel(product.subcategory)}`}
                  </span>
                </div>
              )}

              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-[var(--accent)]">
                  ৳{product.price.toLocaleString()}
                </span>
              </div>

              <div className="border-t border-b border-[var(--text)]/10 py-4">
                <p className="text-foreground leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <PurchaseOptions key={product.id} product={product} productUrl={productUrl} />
              </div>

              {product.category === "Fish" && <div className="glass rounded-xl p-4 text-sm text-muted flex flex-col gap-2 border border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <Fish className="h-4 w-4 text-[var(--accent)]" />
                  <span>Live arrival guarantee</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[var(--accent)]">📦</span>
                  <span>Contact us for delivery cost and availability</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[var(--accent)]">✅</span>
                  <span>7-day health guarantee</span>
                </div>
              </div>}
            </div>
          </div>
        </div>

        {relatedProducts && relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-semibold text-foreground mb-6">
              You may also like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((related) => (
                <Link
                  key={related.id}
                  prefetch={false}
                  href={`/shop/${related.slug}${back.slice(5)}`}
                  className="group glass-card rounded-2xl overflow-hidden hover:border-[var(--accent)]/30 transition border border-[var(--text)]/5"
                >
                  <div className="relative h-48 bg-bg-soft">
                    <SafeImage
                      src={related.image_urls?.[0] || "/placeholder.svg"}
                      alt={related.name}
                      fill
                      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                      className="object-cover group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-foreground group-hover:text-[var(--accent)] transition">
                      {related.name}
                    </h3>
                    <p className="text-[var(--accent)] font-bold mt-1">৳{related.price.toLocaleString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
