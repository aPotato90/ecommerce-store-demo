"use client";

import Link from "next/link";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { mainNav, siteConfig } from "@/lib/site";

import { HeaderSearch } from "./header-search";

export function MobileNavSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const close = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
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
