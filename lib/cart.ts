export interface CartItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  image: string;
}

export function parseCart(raw: string | null): CartItem[] {
  try {
    const items: unknown = JSON.parse(raw || '[]');
    if (!Array.isArray(items)) return [];
    return items.slice(0, 100).filter((item): item is CartItem =>
      item !== null && typeof item === 'object' &&
      ['id','name','slug','image'].every(key => typeof item[key] === 'string') &&
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug) &&
      Number.isFinite(item.price) && item.price >= 0 && item.price < 1e9 &&
      Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 999
    );
  } catch { return []; }
}

// Reject the entire addition if it would exceed a storage limit.
export function withCartAddition(items: CartItem[], item: Omit<CartItem, "quantity">, quantity: number) {
  const existing = items.find(entry => entry.id === item.id);
  const next = { ...item, quantity: (existing?.quantity ?? 0) + quantity };
  if (!Number.isInteger(quantity) || quantity < 1 || (!existing && items.length >= 100) ||
      !parseCart(JSON.stringify([next])).length) return null;
  return existing ? items.map(entry => entry.id === item.id ? next : entry) : [...items, next];
}
