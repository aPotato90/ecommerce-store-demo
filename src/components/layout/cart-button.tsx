"use client";

import { useCart } from "@/components/cart/cart-provider";
import { pluralize } from "@/lib/format";

export function CartButton() {
  const { totals, setOpen, hydrated } = useCart();
  const count = hydrated ? totals.itemCount : 0;
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-haspopup="dialog"
      className="press inline-flex min-h-11 items-center gap-1 px-2 font-medium hover:underline"
    >
      Cart<span aria-hidden="true">{` (${count > 99 ? "99+" : count})`}</span>
      <span className="sr-only">, {pluralize(count, "item")}</span>
    </button>
  );
}
