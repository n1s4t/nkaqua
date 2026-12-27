import Link from "next/link";
import { CATEGORIES, CATEGORY_SLUGS, categoryLabel } from "@/app/data/categories";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-bg-soft text-foreground px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-7 sm:grid-cols-3">
          <div>
            <Link href="/" className="text-xl font-bold">NK <span className="text-accent">Aqua</span></Link>
            <p className="mt-2 text-sm text-muted">Aquarium fish and supplies in Bangladesh.</p>
          </div>
          <nav aria-label="Footer shop categories">
            <h2 className="font-semibold">Shop</h2>
            <ul className="mt-2 grid gap-1.5 text-sm text-muted">
              {Object.keys(CATEGORIES).map(cat => <li key={cat}><Link prefetch={false} href={`/shop?category=${CATEGORY_SLUGS[cat]}`} className="hover:text-accent hover:underline">{categoryLabel(cat)}</Link></li>)}
            </ul>
          </nav>
          <div>
            <h2 className="font-semibold">Contact</h2>
            <ul className="mt-2 grid gap-1.5 text-sm text-muted">
              <li><Link href="/contact" className="hover:text-accent hover:underline">Contact us</Link></li>
              <li><a href="https://wa.me/8801576520009" target="_blank" rel="noopener noreferrer" className="hover:text-accent hover:underline">WhatsApp: 01576520009</a></li>
              <li><a href="tel:01639477361" className="hover:text-accent hover:underline">Phone: 01639477361</a></li>
              <li>Dhaka, Bangladesh</li>
            </ul>
          </div>
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm text-muted">
          <p>© {new Date().getFullYear()} NK Aqua. All rights reserved.</p>
          <Link href="/privacy" className="hover:text-accent hover:underline">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
