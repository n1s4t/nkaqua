import Link from "next/link";
import { Fish, Leaf, Utensils, Wrench, Package, ChevronRight } from "lucide-react";
import { CATEGORIES, CATEGORY_SLUGS, categoryLabel } from "@/app/data/categories";

const icons = { Fish, Plant: Leaf, Food: Utensils, Accessories: Wrench, Others: Package };
export default function CategoryLinks() {
  return (
    <nav aria-label="Shop categories" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {Object.keys(CATEGORIES).map(category => {
        const Icon = icons[category as keyof typeof icons] || Package;
        return <Link key={category} href={`/shop?category=${CATEGORY_SLUGS[category]}`} prefetch={false} className="flex min-h-16 items-center gap-2 rounded-xl border border-border bg-surface px-3 py-3 text-sm font-medium text-foreground hover:border-accent hover:text-accent transition-colors sm:gap-3 sm:px-4">
          <Icon className="size-5 shrink-0 text-accent" aria-hidden="true" />
          <span className="flex-1">{categoryLabel(category)}</span>
          <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-dim" />
        </Link>;
      })}
    </nav>
  );
}
