import Link from "next/link";
import SafeImage from "./SafeImage";
import QuickAddButton from "./QuickAddButton";
import { categoryLabel } from "@/app/data/categories";

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  image_urls?: string[] | null;
  category?: string | null;
  subcategory?: string | null;
}

export default function ProductCard({ product, query = "" }: { product: Product; query?: string }) {
  const mainImage = product.image_urls?.[0] || "/placeholder.svg";
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface">
      <Link href={`/shop/${product.slug}${query}`} prefetch={false} aria-label={`View ${product.name}`} className="relative block aspect-[4/3] overflow-hidden bg-bg-elevated">
        <SafeImage src={mainImage} alt={product.name} fill sizes="(max-width: 639px) 48vw, (max-width: 1023px) 32vw, 25vw" quality={75} className="object-cover" />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        {product.category && <p className="truncate text-xs font-medium text-muted">{categoryLabel(product.category)}</p>}
        <Link prefetch={false} href={`/shop/${product.slug}${query}`} className="text-sm font-semibold break-words text-foreground hover:underline sm:text-base">{product.name}</Link>
        <p className="mt-auto pt-1 text-lg font-bold text-accent">৳{product.price.toLocaleString()}</p>
        <QuickAddButton item={{ id: product.id, name: product.name, slug: product.slug, price: product.price, image: mainImage }} />
      </div>
    </article>
  );
}
