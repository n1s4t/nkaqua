"use client";

import Link from "next/link";
import SafeImage from "@/app/components/SafeImage";
import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/app/context/CartContext";
import { useAuth } from "@/app/context/AuthContext";
import ThemeToggle from "@/app/components/ThemeToggle";
import {
  Menu,
  X,
  ChevronDown,
  ShoppingCart,
  User,
  LogOut,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
} from "lucide-react";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const cartPanel = useRef<HTMLDivElement>(null);
  const mobilePanel = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { totalItems, items, isOpen, setIsOpen, updateQuantity, removeItem, totalPrice } = useCart();
  const { user, signOut } = useAuth();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  useEffect(() => {
    if (!isOpen && !open) return;
    const panel = isOpen ? cartPanel.current : mobilePanel.current;
    if (!panel) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () => Array.from(panel.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')).filter(node => node.getClientRects().length && getComputedStyle(node).visibility === "visible");
    const frame = requestAnimationFrame(() => focusable()[0]?.focus({ preventScroll: true }));
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (isOpen) setIsOpen(false); else setOpen(false);
      }
      if (event.key === "Tab") {
        const controls = focusable();
        const first = controls[0], last = controls[controls.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", handleKey);
      previous?.focus({ preventScroll: true });
    };
  }, [isOpen, open, setIsOpen]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (userOpen) { setUserOpen(false); userRef.current?.querySelector("button")?.focus(); }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [userOpen]);

  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const desktop = matchMedia("(min-width: 768px)");
    const close = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", close);
    const hero = document.getElementById("aquarium");
    const observer = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting), { rootMargin: "-80px 0px 0px" });
    if (hero) observer.observe(hero);
    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", close);
    };
  }, [pathname]);

  const overVideo = pathname === "/" && !pastHero;
  const links = [
    { href: "/", text: "Home" },
    { href: "/shop", text: "Shop" },
    { href: "/#categories", text: "Categories" },
    { href: "/contact", text: "Contact" },
  ];
  const isActive = (path: string) => pathname === path;

  return (
    <>
      <header className={`fixed top-0 left-0 w-full z-50 ${overVideo || open ? "video-nav font-geist h-20" : "h-[72px] bg-bg-soft border-b border-border"}`}>
        <div className={`h-full flex items-center justify-between ${overVideo || open ? "px-6 py-5 md:px-12 lg:px-16" : "max-w-7xl mx-auto px-4 md:px-6"}`}>
          {/* Logo */}
          <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2 group shrink-0" aria-label="NK Aqua home">
            <div className="relative h-10 w-10 rounded-xl overflow-hidden flex items-center justify-center shadow-lg transition-all duration-300 border border-border">
              <SafeImage
                src="/logo.jpeg"
                alt="NK Aqua"
                width={40}
                height={40}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="hidden min-[360px]:block">
              <span className="text-lg sm:text-xl font-semibold text-foreground tracking-tight">
                NK <span className="text-[var(--accent)]">Aqua</span>
              </span>
            </div>
          </Link>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-2">
            {links.map(({ href, text }) => {
              const active = href === "/shop" ? pathname.startsWith("/shop") : isActive(href);
              return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`rounded-lg px-1 lg:px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-accent/10 text-accent" : "text-muted hover:bg-bg-elevated hover:text-foreground"}`}>{text}</Link>;
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            {overVideo && <Link href="https://wa.me/8801576520009" className="hidden lg:block rounded-lg bg-white px-5 py-2 text-sm font-medium text-black transition-transform hover:scale-105">Let&apos;s Talk</Link>}
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Cart */}
            <button
              aria-label={`Open cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}`} aria-expanded={isOpen} aria-controls="cart-drawer" onClick={() => setIsOpen(true)}
              className="relative p-2.5 text-muted hover:text-[var(--accent)] transition rounded-xl hover:bg-[var(--text)]/5"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-5 w-5 bg-primary hover:bg-primary-hover text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[var(--bg)]">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Auth */}
            {user ? (
              <div ref={userRef} className="relative ml-1">
                <button
                  aria-expanded={userOpen}
                  onClick={() => setUserOpen(!userOpen)}
                  className="flex items-center gap-2 pl-1 pr-3 py-1.5 rounded-full bg-[var(--text)]/5 border border-[var(--text)]/10 hover:border-[var(--accent)]/30 transition text-foreground hover:text-foreground"
                >
                  <div className="h-7 w-7 rounded-full bg-primary hover:bg-primary-hover flex items-center justify-center">
                    <User className="h-3.5 w-3.5 text-white" />
                  </div>
                  <span className="text-base font-medium max-w-[80px] truncate">{user.email?.split("@")[0]}</span>
                  <ChevronDown className={`h-3 w-3 transition-transform ${userOpen ? "rotate-180" : ""}`} />
                </button>

                {userOpen && (
                  <div className="absolute top-full right-0 pt-2 w-48">
                    <div className="glass-strong rounded-xl shadow-2xl border border-border overflow-hidden">
                      <div className="px-4 py-3 border-b border-[var(--text)]/10">
                        <p className="text-sm text-muted">Signed in as</p>
                        <p className="text-base text-foreground truncate">{user.email}</p>
                      </div>
                      <Link href="/account" onClick={() => setUserOpen(false)} className="block px-4 py-3 text-foreground">My account</Link>
                      <button
                        onClick={() => { signOut(); setUserOpen(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-danger hover:bg-danger/10 transition text-base"
                      >
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="text-base bg-[var(--text)]/5 hover:bg-[var(--text)]/10 text-muted hover:text-foreground border border-[var(--text)]/10 hover:border-[var(--text)]/20 px-4 py-2.5 rounded-xl font-medium transition-all ml-1"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile */}
          <div className="flex md:hidden items-center gap-1">
            <div className={open ? "hidden" : "flex items-center gap-1"}><ThemeToggle />
            <button aria-label={`Open cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}`} aria-expanded={isOpen} aria-controls="cart-drawer" onClick={() => setIsOpen(true)} className="relative p-2 text-muted">
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-primary hover:bg-primary-hover text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>
            </div>
            <button aria-label={open ? "Close navigation" : "Toggle navigation"} aria-controls="mobile-nav" aria-expanded={open} onClick={() => setOpen(!open)} className="relative z-50 grid size-10 place-items-center text-foreground transition-transform active:scale-90">
              <Menu className={`absolute transition-all duration-300 ${open ? "rotate-90 scale-75 opacity-0" : ""}`} />
              <X className={`absolute transition-all duration-300 ${open ? "" : "-rotate-90 scale-75 opacity-0"}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Cart Drawer */}
      <div className={`fixed inset-0 z-[110] transition-all duration-300 ${isOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}>
        <div className="absolute inset-0 bg-[var(--overlay)]" onClick={() => setIsOpen(false)} />
        <div ref={cartPanel} id="cart-drawer" role="dialog" aria-label="Shopping cart" aria-modal={isOpen || undefined} inert={!isOpen} className={`absolute right-0 h-full w-full max-w-md bg-[var(--bg)] shadow-2xl flex flex-col transition-all duration-300 border-l border-border ${isOpen ? "translate-x-0" : "translate-x-full"}`} style={{ top: 0, paddingTop: "24px" }}>
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-3">
              <ShoppingCart className="h-6 w-6 text-[var(--accent)]" />
              <h2 className="text-2xl font-bold text-foreground">Your Cart</h2>
              <span className="px-2 py-0.5 bg-[var(--accent)]/10 text-[var(--accent)] rounded-full text-sm font-medium">{totalItems}</span>
            </div>
            <button aria-label="Close cart" onClick={() => setIsOpen(false)} className="text-muted hover:text-foreground transition p-1 hover:bg-[var(--text)]/5 rounded-lg">
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            {items.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="h-16 w-16 mx-auto text-dim mb-4" />
                <p className="text-muted text-lg">Your cart is empty</p>
                <Link href="/shop" onClick={() => setIsOpen(false)} className="inline-block mt-4 text-[var(--accent)] hover:text-[var(--accent-deep)] transition text-lg">Start shopping →</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="glass-card rounded-xl p-3 flex gap-3">
                    <Link href={`/shop/${item.slug}`} onClick={() => setIsOpen(false)}>
                      <div className="relative size-12 min-[380px]:size-20 rounded-lg overflow-hidden bg-bg-soft flex-shrink-0">
                        <SafeImage src={item.image} alt={item.name} fill className="object-cover" />
                      </div>
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/shop/${item.slug}`} onClick={() => setIsOpen(false)}>
                        <h4 className="text-lg font-semibold text-foreground truncate hover:text-[var(--accent)] transition">{item.name}</h4>
                      </Link>
                      <p className="text-[var(--accent)] font-bold text-lg mt-1">৳{item.price.toLocaleString()}</p>
                      <div className="flex items-center gap-1 mt-2">
                        <button disabled={item.quantity <= 1} aria-label={`Decrease quantity of ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity - 1)} className="grid size-11 place-items-center disabled:opacity-40 rounded bg-bg-soft border border-border text-muted hover:text-[var(--accent)] transition"><Minus className="h-3 w-3" /></button>
                        <span className="text-base text-foreground w-6 text-center">{item.quantity}</span>
                        <button disabled={item.quantity >= 999} aria-label={`Increase quantity of ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity + 1)} className="grid size-11 place-items-center disabled:opacity-40 rounded bg-bg-soft border border-border text-muted hover:text-[var(--accent)] transition"><Plus className="h-3 w-3" /></button>
                        <button aria-label={`Remove ${item.name}`} onClick={() => removeItem(item.id)} className="ml-auto grid size-11 place-items-center text-dim hover:text-danger transition"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div className="px-6 py-4 border-t border-border">
              <div className="flex justify-between items-center mb-4">
                <span className="text-muted text-lg">Total</span>
                <span className="text-[var(--accent)] font-bold text-2xl">৳{totalPrice.toLocaleString()}</span>
              </div>
              <Link href="/cart" onClick={() => setIsOpen(false)} className="w-full py-3 bg-primary hover:bg-primary-hover text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg text-base">
                View Cart <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          )}
        </div>
      </div>

      <div ref={mobilePanel} id="mobile-nav" role="dialog" aria-label="Navigation" aria-modal={open || undefined} inert={!open}
        className={`fixed inset-x-0 top-0 z-[45] overflow-hidden bg-black/98 font-geist text-white backdrop-blur-xl transition-[height,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${open ? "h-screen h-dvh opacity-100" : "h-0 opacity-0 pointer-events-none"}`}>
        <div className={`flex h-full flex-col justify-center-safe gap-5 overflow-y-auto px-8 pt-24 pb-8 transition-all duration-500 ${open ? "translate-y-0 opacity-100 delay-100" : "translate-y-8 opacity-0"}`}>
          {links.map(({ href, text }) => <Link key={href} href={href} onClick={() => setOpen(false)} className="shrink-0 text-3xl font-medium text-white/90 hover:text-white">{text}</Link>)}
          <div className="flex flex-wrap items-center gap-5 text-sm text-white/80">
            {user ? <><Link href="/account" onClick={() => setOpen(false)}>My account</Link><button onClick={() => { signOut(); setOpen(false); }}>Sign Out</button></> : <>
              <Link href="/auth/login" onClick={() => setOpen(false)}>Sign In</Link>
              <Link href="/auth/signup" onClick={() => setOpen(false)}>Get Started</Link>
            </>}
          </div>
          <a href="https://wa.me/8801576520009" onClick={() => setOpen(false)} className="mt-6 self-start rounded-full bg-white px-8 py-3.5 text-base font-medium text-black transition-transform hover:scale-105">Let&apos;s Talk</a>
        </div>
      </div>
    </>
  );
}
