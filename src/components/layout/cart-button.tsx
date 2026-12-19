"use client";

import { useCart } from "@/components/cart/cart-provider";
import { loadCartDrawer } from "@/components/cart/lazy-cart-drawer";
import { pluralize } from "@/lib/format";

export function CartButton() {
  const { totals, setOpen, hydrated } = useCart();
  const count = hydrated ? totals.itemCount : 0;
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      onPointerEnter={loadCartDrawer}
      onFocus={loadCartDrawer}
      aria-haspopup="dialog"
      // Starts with the visible word "Cart" (WCAG 2.5.3) and spells out the count.
      aria-label={`Cart, ${pluralize(count, "item")}`}
      className="press inline-flex min-h-11 items-center gap-1 px-2 font-medium hover:underline"
    >
      Cart ({count > 99 ? "99+" : count})
    </button>
  );
}
