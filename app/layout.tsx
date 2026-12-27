import SiteAnalytics from "@/app/components/Analytics";
import { siteUrl } from "@/lib/site";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display, Geist } from "next/font/google";
import "./globals.css";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import FloatingWhatsApp from "@/app/components/FloatingWhatsApp";
import { CartProvider } from "@/app/context/CartContext";
import { AuthProvider } from "@/app/context/AuthContext";
import { ThemeProvider } from "@/app/context/ThemeContext";
import { Toaster } from "sonner";
import { themeBootstrap } from "@/lib/theme";

const geist = Geist({ variable: "--geist-face", subsets: ["latin"], weight: "variable", preload: false });

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: "variable",
});

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "variable",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "NK Aqua",
  description: "Explore vibrant aquarium fish and build your underwater world.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${geist.variable} ${jakarta.variable} ${playfair.variable} h-full antialiased`}
    >
      <head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body
        className="min-h-full flex flex-col"
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <Header />
              <main className="flex-1 pt-[72px]">{children}</main>
              <Footer />
              <FloatingWhatsApp />
              <SiteAnalytics />
              <Toaster
                position="top-right"
                toastOptions={{
                  style: {
                    background: "var(--bg-soft)",
                    color: "var(--text)",
                    border: "1px solid var(--border)",
                  },
                }}
              />
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
