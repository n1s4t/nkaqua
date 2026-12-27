"use client";

import AddToCartButton from "./AddToCartButton";
import type { ComponentProps } from "react";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";

interface WhatsAppButtonProps {
  product: ComponentProps<typeof AddToCartButton>["product"];
  productUrl: string;
}

export default function PurchaseOptions({ product, productUrl }: WhatsAppButtonProps) {
  const { name: productName, price, description } = product;
  const [input, setInput] = useState("1");
  const quantity = Math.max(1, Math.min(999, Number(input) || 1));
  const increaseQty = () => setInput(String(quantity + 1));
  const decreaseQty = () => setInput(String(quantity - 1));

  const handleWhatsAppClick = () => {
    const totalPrice = price * quantity;
    const message = [
      '*Order request*',
      'Product: ' + productName,
      'Price per unit: BDT ' + price.toLocaleString(),
      'Quantity: ' + quantity,
      'Estimated total: BDT ' + totalPrice.toLocaleString(),
      description.substring(0, 100),
      productUrl,
      'Please confirm availability, delivery charges and the final price.'
    ].join('\n');

    const phoneNumber = "8801576520009";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="purchase-quantity" className="text-muted font-medium text-sm">Quantity</label>
        <div className="flex items-center bg-bg-soft border border-border rounded-xl overflow-hidden">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={quantity <= 1} onClick={decreaseQty}
            className="grid size-11 place-items-center disabled:opacity-40 text-dim hover:text-[var(--accent)] hover:bg-[var(--accent)]/10 transition"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            aria-label="Quantity"
            id="purchase-quantity"
            inputMode="numeric"
            maxLength={3}
            value={input}
            onBlur={() => setInput(String(quantity))}
            onChange={e => setInput(e.target.value.replace(/[^0-9]/g, ""))}
            className="w-16 text-center bg-transparent border-x border-border py-2 outline-none text-foreground"
          />
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={quantity >= 999} onClick={increaseQty}
            className="grid size-11 place-items-center disabled:opacity-40 text-dim hover:text-[var(--accent)] hover:bg-[var(--accent)]/10 transition"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
      <p aria-live="polite" className="flex justify-between gap-2 text-muted">Subtotal <strong className="text-foreground">৳{(price * quantity).toLocaleString()}</strong></p>
      <AddToCartButton product={product} quantity={quantity} />
      <button
        onClick={handleWhatsAppClick}
        className="w-full bg-whatsapp hover:bg-whatsapp-hover text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.48 3.45 1.38 4.94L2 22l5.94-1.3c1.43.78 3.07 1.2 4.77 1.2 5.46 0 9.91-4.45 9.91-9.91 0-2.63-1.03-5.11-2.9-6.98A9.86 9.86 0 0 0 12.04 2zm.04 1.99c4.37 0 7.92 3.55 7.92 7.92 0 4.37-3.55 7.92-7.92 7.92-1.45 0-2.85-.39-4.07-1.13l-.63-.37-3.53.77.77-3.45-.4-.66A7.92 7.92 0 0 1 12.08 4zM8.08 8.09c.23-.13.48-.2.74-.2.21 0 .41.02.61.08.22.07.42.21.58.38.24.26.4.6.49.96.05.19.1.38.13.58.02.09.05.19.07.28.03.13.06.25.09.38.01.05.02.09.03.13.04.12.09.2.17.26.08.06.17.09.27.09.1 0 .19-.03.28-.08.08-.05.15-.12.2-.2.1-.15.16-.33.21-.52.05-.19.09-.38.13-.57.05-.3.1-.6.17-.89.04-.17.09-.33.16-.49.03-.07.07-.14.12-.21.05-.07.11-.13.17-.18.07-.06.15-.1.23-.14.08-.03.16-.05.25-.05.16 0 .31.04.45.13.14.09.26.22.35.38.19.33.28.71.28 1.1 0 .22-.03.43-.1.64-.07.21-.16.41-.28.6-.12.18-.26.34-.42.47-.07.06-.14.11-.22.15-.08.04-.16.07-.24.1a4.5 4.5 0 0 1-1.56.24c-.26 0-.51-.03-.76-.09-.25-.06-.49-.15-.72-.26-.22-.11-.43-.24-.62-.39a3.2 3.2 0 0 1-.48-.55c-.13-.19-.24-.4-.32-.63-.08-.23-.12-.47-.12-.71 0-.36.07-.71.2-1.05.13-.34.32-.66.55-.93.23-.27.5-.49.81-.66z"/>
        </svg>
        Buy on WhatsApp
      </button>
    </div>
  );
}
