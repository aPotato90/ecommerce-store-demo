import Link from "next/link";

import { mainNav } from "@/lib/site";

import { CartButton } from "./cart-button";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="wrap flex h-16 items-center gap-1 sm:gap-3">
        <Logo />
        <nav aria-label="Main" className="ml-8 hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.slice(1).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center px-3 text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link
            href="/shop#shop-search"
            className="hidden min-h-11 items-center px-2 font-medium hover:underline sm:inline-flex"
          >
            Search
          </Link>
          <ThemeToggle />
          <CartButton />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
