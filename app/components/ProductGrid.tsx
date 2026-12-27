import ProductCard from "./ProductCard";

type Product = Parameters<typeof ProductCard>[0]["product"];

export default function ProductGrid({ products, query }: { products: Product[]; query?: string }) {
  if (!products.length) {
    return <div className="text-center py-10 rounded-xl border border-border bg-surface">
      <h2 className="font-semibold text-foreground">No products found</h2>
      <p className="mt-1 text-sm text-muted">Try another category or search term.</p>
    </div>;
  }
  return <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 sm:gap-4">
    {products.map(product => <ProductCard key={product.id} product={product} query={query} />)}
  </div>;
}
