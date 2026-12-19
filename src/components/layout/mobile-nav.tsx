"use client";

import Link from "next/link";
import { useState } from "react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { mainNav, siteConfig } from "@/lib/site";

import { HeaderSearch } from "./header-search";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="press inline-flex min-h-11 items-center px-2 font-medium hover:underline lg:hidden"
        >
          Menu
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[88%] max-w-sm">
        <SheetHeader>
          <SheetTitle className="text-lg">{siteConfig.name}</SheetTitle>
          <SheetDescription>
            Browse the demo catalogue of fictional pieces.
          </SheetDescription>
        </SheetHeader>
        <div className="px-4">
          <HeaderSearch id="mobile-search" onSubmit={close} />
        </div>
        <nav aria-label="Mobile">
          <ul className="flex flex-col px-2 pt-2">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  className="text-lead flex min-h-12 items-center px-3 hover:bg-muted"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/orders"
                onClick={close}
                className="text-lead flex min-h-12 items-center px-3 hover:bg-muted"
              >
                Your orders
              </Link>
            </li>
            <li>
              <Link
                href="/cart"
                onClick={close}
                className="text-lead flex min-h-12 items-center px-3 hover:bg-muted"
              >
                Cart
              </Link>
            </li>
          </ul>
        </nav>
        <p className="text-step-small mt-auto p-4 text-muted-foreground">
          {siteConfig.disclaimer}
        </p>
      </SheetContent>
    </Sheet>
  );
}
