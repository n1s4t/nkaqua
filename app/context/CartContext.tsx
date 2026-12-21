"use client";

import { createContext, useContext, useState, useSyncExternalStore } from 'react';
import { parseCart, type CartItem } from '@/lib/cart';
export type { CartItem } from '@/lib/cart';

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}
const CartContext = createContext<CartContextType | undefined>(undefined);
const KEY = 'nkaqua-cart';
const EMPTY: CartItem[] = [];
let cachedRaw: string | null | undefined;
let cachedItems = EMPTY;
let memoryOnly = false;
function getSnapshot() {
  if (memoryOnly) return cachedItems;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== cachedRaw) { cachedRaw = raw; cachedItems = parseCart(raw); }
  } catch { memoryOnly = true; }
  return cachedItems;
}
function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === KEY || event.key === null) listener(); };
  window.addEventListener('storage', onStorage);
  window.addEventListener('nkaqua-cart-change', listener);
  return () => { window.removeEventListener('storage', onStorage); window.removeEventListener('nkaqua-cart-change', listener); };
}
function save(items: CartItem[]) {
  cachedItems = parseCart(JSON.stringify(items));
  cachedRaw = JSON.stringify(cachedItems);
  try { localStorage.setItem(KEY, cachedRaw); memoryOnly = false; } catch { memoryOnly = true; }
  window.dispatchEvent(new Event('nkaqua-cart-change'));
}
function addItem(item: Omit<CartItem, 'quantity'>) {
  const items = getSnapshot();
  const existing = items.find(entry => entry.id === item.id);
  save(existing ? items.map(entry => entry.id === item.id ? {...entry, quantity: Math.min(999, entry.quantity+1)} : entry) : [...items, {...item, quantity:1}]);
}
const removeItem = (id: string) => save(getSnapshot().filter(item => item.id !== id));
function updateQuantity(id: string, quantity: number) {
  if (!Number.isFinite(quantity)) return;
  if (quantity < 1) return removeItem(id);
  save(getSnapshot().map(item => item.id === id ? {...item, quantity: Math.min(999, Math.floor(quantity))} : item));
}
const clearCart = () => save([]);
export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  const [isOpen, setIsOpen] = useState(false);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return <CartContext.Provider value={{items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice, isOpen, setIsOpen}}>{children}</CartContext.Provider>;
}
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
