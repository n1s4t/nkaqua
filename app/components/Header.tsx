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
  ShoppingBag,
  User,
  LogOut,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  Home,
  Phone,
  Search,
  Fish,
  Leaf,
  Apple,
  Wrench,
  Package,
  LayoutGrid,
  ChevronRight,
} from "lucide-react";
import { CATEGORIES, CATEGORY_SLUGS } from "@/app/data/categories";

const categoryMeta: Record<string, { icon: React.ElementType; gradient: string }> = {
  Fish: { icon: Fish, gradient: "bg-category-fish/15 text-category-fish" },
  Plant: { icon: Leaf, gradient: "bg-category-plant/15 text-category-plant" },
  Food: { icon: Apple, gradient: "bg-category-food/15 text-category-food" },
  Accessories: { icon: Wrench, gradient: "bg-category-accessories/15 text-category-accessories" },
  Others: { icon: Package, gradient: "bg-category-others/15 text-category-others" },
};

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const cartPanel = useRef<HTMLDivElement>(null);
  const mobilePanel = useRef<HTMLDivElement>(null);
  const catRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { totalItems, items, isOpen, setIsOpen, updateQuantity, removeItem, totalPrice } = useCart();
  const { user, signOut } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false);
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
    const frame = requestAnimationFrame(() => focusable()[0]?.focus());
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
      previous?.focus();
    };
  }, [isOpen, open, setIsOpen]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (catOpen) { setCatOpen(false); catRef.current?.querySelector("button")?.focus(); }
      if (userOpen) { setUserOpen(false); userRef.current?.querySelector("button")?.focus(); }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [catOpen, userOpen]);

  const isActive = (path: string) => pathname === path;

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 border-b ${
          scrolled
            ? "h-[72px] glass-strong shadow-lg border-border"
            : "h-[80px] bg-bg-soft border-border"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-full flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative h-10 w-10 rounded-xl overflow-hidden flex items-center justify-center shadow-lg transition-all duration-300 border border-border">
              <SafeImage
                src="/logo.jpeg"
                alt="NK Aqua"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="hidden min-[360px]:block">
              <span className="text-xl font-bold text-foreground tracking-tight">
                NK <span className="text-[var(--accent)]">Aqua</span>
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center bg-[var(--text)]/[0.03] rounded-2xl p-1 border border-[var(--text)]/[0.08]">
            <Link
              href="/"
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-base font-medium transition-all ${
                isActive("/")
                  ? "bg-[var(--accent)]/15 text-[var(--accent)] border border-border"
                  : "text-muted hover:text-foreground hover:bg-[var(--text)]/5 border border-transparent"
              }`}
            >
              <Home className="h-4 w-4" />
              Home
            </Link>

            <Link
              href="/contact"
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-base font-medium transition-all ${
                isActive("/contact")
                  ? "bg-[var(--accent)]/15 text-[var(--accent)] border border-border"
                  : "text-muted hover:text-foreground hover:bg-[var(--text)]/5 border border-transparent"
              }`}
            >
              <Phone className="h-4 w-4" />
              Contact
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-2">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Search */}
            <Link href="/shop" aria-label="Browse products" className="p-2.5 text-muted hover:text-[var(--accent)] transition rounded-xl hover:bg-[var(--text)]/5">
              <Search className="h-5 w-5" />
            </Link>

            {/* Cart */}
            <button
              aria-label="Open cart" aria-expanded={isOpen} aria-controls="cart-drawer" onClick={() => setIsOpen(true)}
              className="relative p-2.5 text-muted hover:text-[var(--accent)] transition rounded-xl hover:bg-[var(--text)]/5"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-5 w-5 bg-primary hover:bg-primary-hover text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[var(--bg)]">
                  {totalItems}
                </span>
              )}
            </button>

            <div className="h-6 w-px bg-[var(--text)]/10 mx-1" />

            {/* Shop CTA */}
            <div
              ref={catRef}
              className="relative"
              onMouseEnter={() => setCatOpen(true)}
              onMouseLeave={() => setCatOpen(false)}
            >
              <button
                aria-expanded={catOpen}
                onClick={() => setCatOpen((prev) => !prev)}
                className={`flex items-center gap-2 pl-4 pr-3 py-2.5 rounded-xl text-base font-semibold transition-all cursor-pointer border ${
                  catOpen || pathname.startsWith("/shop")
                    ? "bg-primary-hover text-on-primary border-control-border shadow-sm"
                    : "bg-primary hover:bg-primary-hover text-on-primary border-transparent shadow-sm"
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                Shop Now
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${catOpen ? "rotate-180" : ""}`} />
              </button>

              {catOpen && (
                <div className="absolute top-full right-0 pt-3 w-[28rem]">
                  <div className="glass-strong rounded-2xl shadow-2xl overflow-hidden border border-border">
                    <div className="px-5 py-4 bg-accent/10 border-b border-border flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <LayoutGrid className="h-5 w-5 text-[var(--accent)]" />
                        <span className="text-lg font-bold text-foreground tracking-tight">Shop by Category</span>
                      </div>
                      <Link
                        href="/shop"
                        onClick={() => setCatOpen(false)}
                        className="text-sm text-[var(--accent)] hover:text-foreground transition flex items-center gap-1"
                      >
                        View All <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <div className="p-3 grid grid-cols-2 gap-2">
                      {Object.entries(CATEGORIES).map(([cat, subs]) => {
                        const meta = categoryMeta[cat] || { icon: Package, gradient: "bg-category-others/15 text-category-others" };
                        const Icon = meta.icon;
                        return (
                          <div key={cat} className="group">
                            <Link
                              href={`/shop?category=${CATEGORY_SLUGS[cat]}`}
                              onClick={() => setCatOpen(false)}
                              className="flex items-start gap-3 p-3 rounded-xl transition-all border border-transparent hover:border-border hover:bg-[var(--accent)]/5"
                            >
                              <div className={`h-10 w-10 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0 ${meta.gradient}`}>
                                <Icon className="h-5 w-5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <span className="text-base font-semibold text-foreground group-hover:text-[var(--accent)] transition">
                                    {cat}
                                  </span>
                                  <ChevronRight className="h-3.5 w-3.5 text-dim group-hover:text-[var(--accent)] transition" />
                                </div>
                                <div className="mt-1.5 flex flex-wrap gap-1">
                                  {subs.slice(0, 3).map((sub) => (
                                    <span
                                      key={sub}
                                      className="text-xs px-1.5 py-0.5 rounded bg-[var(--text)]/5 text-dim border border-[var(--text)]/5"
                                    >
                                      {sub}
                                    </span>
                                  ))}
                                  {subs.length > 3 && (
                                    <span className="text-xs px-1.5 py-0.5 rounded bg-[var(--text)]/5 text-muted border border-[var(--text)]/5">
                                      +{subs.length - 3}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </Link>
                          </div>
                        );
                      })}
                    </div>

                    <div className="px-5 py-3 bg-accent/5 border-t border-border flex items-center justify-between">
                      <span className="text-sm text-muted">Free delivery on orders over ৳5000</span>
                      <span className="text-sm text-[var(--accent)] font-medium">New arrivals weekly →</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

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
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle />
            <button aria-label="Open cart" aria-expanded={isOpen} aria-controls="cart-drawer" onClick={() => setIsOpen(true)} className="relative p-2 text-muted">
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-primary hover:bg-primary-hover text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>
            <button aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)} className="p-2 text-muted hover:text-foreground transition rounded-xl hover:bg-[var(--text)]/5">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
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
                      <div className="relative h-20 w-20 rounded-lg overflow-hidden bg-bg-soft flex-shrink-0">
                        <SafeImage src={item.image} alt={item.name} fill className="object-cover" />
                      </div>
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/shop/${item.slug}`} onClick={() => setIsOpen(false)}>
                        <h4 className="text-lg font-semibold text-foreground truncate hover:text-[var(--accent)] transition">{item.name}</h4>
                      </Link>
                      <p className="text-[var(--accent)] font-bold text-lg mt-1">৳{item.price.toLocaleString()}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <button aria-label={`Decrease quantity of ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 rounded bg-bg-soft border border-border text-muted hover:text-[var(--accent)] transition"><Minus className="h-3 w-3" /></button>
                        <span className="text-base text-foreground w-6 text-center">{item.quantity}</span>
                        <button aria-label={`Increase quantity of ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 rounded bg-bg-soft border border-border text-muted hover:text-[var(--accent)] transition"><Plus className="h-3 w-3" /></button>
                        <button aria-label={`Remove ${item.name}`} onClick={() => removeItem(item.id)} className="ml-auto p-1 text-dim hover:text-danger transition"><Trash2 className="h-4 w-4" /></button>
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

      {/* Mobile Drawer */}
      <div className={`fixed inset-0 z-[100] transition-all duration-300 ${open ? "opacity-100 visible" : "opacity-0 invisible"}`}>
        <div className="absolute inset-0 bg-[var(--overlay)]" onClick={() => setOpen(false)} />
        <div ref={mobilePanel} role="dialog" aria-label="Navigation" aria-modal={open || undefined} inert={!open} className={`absolute right-0 h-full w-72 bg-[var(--bg)] shadow-xl flex flex-col transition-all duration-300 border-l border-border ${open ? "translate-x-0" : "translate-x-full"}`} style={{ top: 0, paddingTop: "80px" }}>
          <button aria-label="Close navigation" onClick={() => setOpen(false)} className="absolute top-4 right-4 text-muted hover:text-foreground p-1"><X className="h-5 w-5" /></button>

          <div className="flex flex-col gap-2 p-4">
            <Link href="/" onClick={() => setOpen(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition text-base ${isActive("/") ? "bg-[var(--accent)]/15 text-[var(--accent)]" : "text-muted hover:text-foreground hover:bg-[var(--text)]/5"}`}>
              <Home className="h-5 w-5" /> Home
            </Link>
            <Link href="/shop" onClick={() => setOpen(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition text-base ${isActive("/shop") ? "bg-[var(--accent)]/15 text-[var(--accent)]" : "text-muted hover:text-foreground hover:bg-[var(--text)]/5"}`}>
              <ShoppingBag className="h-5 w-5" /> Shop
            </Link>
            <Link href="/contact" onClick={() => setOpen(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition text-base ${isActive("/contact") ? "bg-[var(--accent)]/15 text-[var(--accent)]" : "text-muted hover:text-foreground hover:bg-[var(--text)]/5"}`}>
              <Phone className="h-5 w-5" /> Contact
            </Link>

            <div className="border-t border-[var(--text)]/10 pt-4 mt-2 space-y-3">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-4">
                    <div className="h-10 w-10 rounded-full bg-primary hover:bg-primary-hover flex items-center justify-center"><User className="h-5 w-5 text-white" /></div>
                    <div><p className="text-base text-foreground font-medium">{user.email?.split("@")[0]}</p><p className="text-sm text-dim truncate max-w-[180px]">{user.email}</p></div>
                  </div>
                  <button onClick={() => { signOut(); setOpen(false); }} className="flex items-center gap-2 text-danger hover:text-danger transition text-base px-4 py-2"><LogOut className="h-4 w-4" /> Sign Out</button>
                </>
              ) : (
                <div className="space-y-2 px-4">
                  <Link href="/auth/login" onClick={() => setOpen(false)} className="block w-full text-center py-2.5 border border-[var(--text)]/10 rounded-xl text-muted hover:text-foreground hover:bg-[var(--text)]/5 transition text-base">Sign In</Link>
                  <Link href="/auth/signup" onClick={() => setOpen(false)} className="block w-full text-center py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl font-medium text-base">Get Started</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
