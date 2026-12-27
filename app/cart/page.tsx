"use client";

import Link from "next/link";
import SafeImage from "@/app/components/SafeImage";
import { useCart } from "@/app/context/CartContext";
import { toast } from "sonner";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Package, MessageCircle } from "lucide-react";

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalItems, totalPrice } = useCart();

  const handleCheckout = () => {
    if (items.length === 0) return;
    const phoneNumber = "8801576520009";
    const message = ['*Order request from NK Aqua*', ...items.map((item, index) =>
      (index + 1) + '. ' + item.name + ' - Qty: ' + item.quantity + ' x BDT ' + item.price.toLocaleString()
    ), 'Estimated total: BDT ' + totalPrice.toLocaleString(), 'Please confirm availability, delivery charges and the final price.'].join('\n');
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    toast.success("Review and send your order in WhatsApp.");
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--bg)] px-6 py-20">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-accent/10 border border-border mb-8">
            <ShoppingBag className="h-12 w-12 text-[var(--accent)]/50" />
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">Your cart is empty</h1>
          <p className="text-muted text-lg mb-8 max-w-md mx-auto">
            Explore our collection of vibrant aquarium fish and find the perfect additions for your underwater world.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-3 bg-primary hover:bg-primary-hover text-white px-8 py-3 rounded-xl font-semibold text-base transition-all glow-button"
          >
            Browse Shop
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <ShoppingBag className="h-8 w-8 text-[var(--accent)]" />
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground">Your Cart</h1>
          <span className="ml-2 px-3 py-1 bg-[var(--accent)]/10 text-[var(--accent)] rounded-full text-base font-medium">
            {totalItems} {totalItems === 1 ? "item" : "items"}
          </span>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.id} className="glass-card rounded-2xl p-4 flex flex-wrap sm:flex-nowrap gap-3 sm:gap-4 items-center group">
                <Link href={`/shop/${item.slug}`} className="flex-shrink-0">
                  <div className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-xl overflow-hidden bg-bg-soft">
                    <SafeImage src={item.image} alt={item.name} fill className="object-cover group-hover:scale-110 transition duration-500" />
                  </div>
                </Link>

                <div className="flex-1 min-w-0">
                  <Link href={`/shop/${item.slug}`}>
                    <h3 className="text-xl font-semibold text-foreground truncate hover:text-[var(--accent)] transition">{item.name}</h3>
                  </Link>
                  <p className="text-[var(--accent)] font-bold text-2xl mt-1">
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </p>
                  {item.quantity > 1 && (
                    <p className="text-dim text-base">৳{item.price.toLocaleString()} each</p>
                  )}
                </div>

                <div className="flex items-center gap-3 ml-auto">
                  <div className="flex items-center gap-2 bg-bg-soft/80 rounded-xl border border-border">
                    <button disabled={item.quantity <= 1} aria-label={`Decrease quantity of ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity - 1)} className="grid size-11 place-items-center disabled:opacity-40 hover:text-[var(--accent)] transition text-muted">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-foreground font-semibold text-base">{item.quantity}</span>
                    <button disabled={item.quantity >= 999} aria-label={`Increase quantity of ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity + 1)} className="grid size-11 place-items-center disabled:opacity-40 hover:text-[var(--accent)] transition text-muted">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    aria-label={`Remove ${item.name} from cart`}
                    onClick={() => { removeItem(item.id); toast.success("Removed from cart"); }}
                    className="grid size-11 place-items-center text-dim hover:text-danger transition"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="glass-card rounded-2xl p-6 sticky top-24">
              <h2 className="font-display text-2xl font-bold text-foreground mb-6">Order Summary</h2>

              <div className="space-y-3 mb-6">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-base">
                    <span className="text-muted truncate max-w-[150px]">{item.name} × {item.quantity}</span>
                    <span className="text-foreground">৳{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-3 flex justify-between">
                  <span className="text-foreground font-semibold text-lg">Total</span>
                  <span className="text-[var(--accent)] font-bold text-2xl">৳{totalPrice.toLocaleString()}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full py-3 bg-whatsapp hover:bg-whatsapp-hover text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg text-base"
              >
                <MessageCircle className="h-5 w-5" />
                Order on WhatsApp
              </button>

              <div className="mt-4 flex items-center gap-2 text-dim text-base">
                <Package className="h-4 w-4" />
                <span>Delivery charges confirmed when ordering</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
