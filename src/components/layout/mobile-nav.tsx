"use client";

import Link from "next/link";
import { MenuIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { mainNav, siteConfig } from "@/lib/site";

import { ThemeToggle } from "./theme-toggle";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <MenuIcon aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[85%] max-w-xs">
        <SheetHeader className="pt-5">
          <SheetTitle className="font-heading text-lg">{siteConfig.name}</SheetTitle>
          <SheetDescription>Browse the demo catalogue.</SheetDescription>
        </SheetHeader>
        <nav aria-label="Mobile">
          <ul className="flex flex-col px-2">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  className="flex rounded-full px-4 py-3 text-lg font-medium hover:bg-secondary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/orders"
                onClick={close}
                className="flex rounded-full px-4 py-3 text-lg font-medium hover:bg-secondary"
              >
                Your orders
              </Link>
            </li>
            <li>
              <Link
                href="/saved"
                onClick={close}
                className="flex rounded-full px-4 py-3 text-lg font-medium hover:bg-secondary"
              >
                Saved
              </Link>
            </li>
            <li>
              <Link
                href="/cart"
                onClick={close}
                className="flex rounded-full px-4 py-3 text-lg font-medium hover:bg-secondary"
              >
                Cart
              </Link>
            </li>
          </ul>
        </nav>
        <div className="flex items-center gap-2 px-6 sm:hidden">
          <span className="text-[0.9375rem] text-muted-foreground">Theme</span>
          <ThemeToggle />
        </div>
        <p className="mt-auto p-4 text-[0.9375rem] text-muted-foreground">
          {siteConfig.disclaimer}
        </p>
      </SheetContent>
    </Sheet>
  );
}
