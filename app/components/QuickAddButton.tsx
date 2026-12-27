"use client";

import { useCart } from "@/app/context/CartContext";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";

export default function QuickAddButton({ item }: { item: { id: string; name: string; slug: string; price: number; image: string } }) {
  const { addItem } = useCart();
  return <button type="button" onClick={() => { addItem(item); toast.success(`${item.name} added to cart`); }} aria-label={`Add to cart: ${item.name}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-control-border px-2.5 text-sm font-semibold text-foreground hover:border-accent hover:text-accent transition-colors">
    <ShoppingCart aria-hidden="true" className="size-4" /><span>Add to cart</span>
  </button>;
}
