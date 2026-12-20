"use client";

import { ShoppingBagIcon } from "lucide-react";

import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/format";

export function CartButton() {
  const { totals, setOpen, hydrated } = useCart();
  const count = totals.itemCount;
  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative"
      onClick={() => setOpen(true)}
      aria-label={`Open cart, ${pluralize(count, "item")}`}
      aria-haspopup="dialog"
      data-cart-target=""
    >
      <ShoppingBagIcon aria-hidden="true" />
      {hydrated && count > 0 && (
        <span
          aria-hidden="true"
          data-cart-count=""
          className="absolute top-0.5 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-brand px-1 text-[0.6875rem] leading-none font-semibold text-brand-foreground tabular-nums"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Button>
  );
}
