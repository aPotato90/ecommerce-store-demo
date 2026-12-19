import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";

import { AuthProvider } from "@/components/auth/auth-provider";
import { LazyCartDrawer } from "@/components/cart/lazy-cart-drawer";
import { CartProvider } from "@/components/cart/cart-provider";
import { DemoBanner } from "@/components/layout/demo-banner";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { InlineScript } from "@/components/theme/inline-script";
import { ThemeSync } from "@/components/theme/theme-sync";
import { Toaster } from "@/components/ui/sonner";
import { siteConfig } from "@/lib/site";
import { themeInitScript } from "@/lib/theme/theme";

import "./globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Stoneware made in small firings (demo)`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.author, url: siteConfig.portfolioUrl }],
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
  },
  // A demo store should not compete with real shops in search results.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#edede9" },
    { media: "(prefers-color-scheme: dark)", color: "#121514" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${schibsted.variable} h-full antialiased`}
    >
      <head>
        {/* Applies the saved/system theme before first paint to avoid a flash. */}
        <InlineScript html={themeInitScript} />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only z-50 bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Skip to content
        </a>
        <AuthProvider>
          <CartProvider>
            <DemoBanner />
            <SiteHeader />
            <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
              {children}
            </main>
            <SiteFooter />
            <LazyCartDrawer />
            <Toaster position="bottom-center" closeButton />
          </CartProvider>
        </AuthProvider>
        <ThemeSync />
      </body>
    </html>
  );
}
