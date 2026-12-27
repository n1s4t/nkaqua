export function productSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 160).replace(/^-|-$/g, "");
}

type Entry = { name: string; slug: string; price: number; category?: string; image_urls?: string[] | null };
export function inventoryResults<T extends Entry>(items: T[], search: string, category: string, sort: string) {
  const term = search.trim().toLowerCase();
  const matches = items.filter(item =>
    (!category || (category === "missing" ? !item.image_urls?.length : item.category === category)) &&
    (item.name.toLowerCase().includes(term) || item.slug.toLowerCase().includes(term))
  );
  if (sort === "name") matches.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "low") matches.sort((a, b) => a.price - b.price);
  if (sort === "high") matches.sort((a, b) => b.price - a.price);
  return matches;
}
