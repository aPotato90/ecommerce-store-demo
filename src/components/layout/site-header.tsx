import Link from "next/link";

import { mainNav } from "@/lib/site";

import { CartButton } from "./cart-button";
import { InstantSearch } from "./instant-search";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { MobileSearch } from "./mobile-search";
import { SavedLink } from "./saved-link";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="wrap flex h-16 items-center gap-1 md:h-18">
        <MobileNav />
        <Logo />
        <nav aria-label="Main" className="ml-6 hidden md:block">
          <ul className="flex items-center">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-full px-3 py-2 text-[0.9375rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <InstantSearch
            id="header-search"
            className="mr-1 hidden w-60 lg:block xl:w-72"
          />
          <MobileSearch />
          <SavedLink className="hidden sm:inline-flex" />
          <ThemeToggle className="hidden sm:inline-flex" />
          <CartButton />
        </div>
      </div>
    </header>
  );
}
