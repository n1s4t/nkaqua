"use client";

import { useCart } from "@/app/context/CartContext";
import { toast } from "sonner";
import { ShoppingCart } from "lucide-react";


interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  description: string;
  image_urls?: string[];
}

export default function AddToCartButton({ product, quantity }: { product: Product; quantity: number }) {
  const { addItem, setIsOpen } = useCart();

  const handleAdd = () => {
    const added = addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.image_urls?.[0] || "/placeholder.svg",
    }, quantity);
    if (!added) return toast.error("Couldn’t add this quantity. Check your cart limits.");
    setIsOpen(true);
  };

  return (
    <button type="button" onClick={handleAdd} className="flex w-full min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary hover:bg-primary-hover">
      <ShoppingCart className="size-5" /> Add to Cart
    </button>
  );
}
