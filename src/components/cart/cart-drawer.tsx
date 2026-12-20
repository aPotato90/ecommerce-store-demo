"use client";

import Link from "next/link";
import { ShoppingBagIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { pluralize } from "@/lib/format";

import { CartLineItem } from "./cart-line-item";
import { useCart } from "./cart-provider";
import { CartSummary } from "./cart-summary";
import { FreeShippingProgress } from "./free-shipping-progress";

export function CartDrawer() {
  const { isOpen, setOpen, lines, totals } = useCart();
  const close = () => setOpen(false);

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="px-5 pt-5">
          <SheetTitle className="text-2xl font-medium tracking-[-0.025em]">
            Your cart
          </SheetTitle>
          <SheetDescription>
            {totals.itemCount === 0
              ? "Your cart is empty."
              : `${pluralize(totals.itemCount, "item")} in your cart.`}
          </SheetDescription>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <ShoppingBagIcon
              aria-hidden="true"
              className="size-12 text-muted-foreground"
            />
            <p className="text-muted-foreground">
              Nothing here yet. Let&apos;s fix that.
            </p>
            <Button asChild onClick={close}>
              <Link href="/shop">Browse the shop</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="mx-5 rounded-2xl bg-secondary px-4 py-3">
              <FreeShippingProgress subtotal={totals.subtotal} />
            </div>
            <ul className="flex-1 overflow-y-auto px-5" aria-label="Cart items">
              {totals.lines.map((line) => (
                <CartLineItem
                  key={line.key}
                  line={line}
                  lineTotal={line.lineTotal}
                  compact
                  onNavigate={close}
                />
              ))}
            </ul>
            <SheetFooter className="gap-3 bg-card p-5">
              <CartSummary totals={totals} />
              <Button asChild size="lg" className="h-11 w-full text-base">
                <Link href="/checkout" onClick={close}>
                  Checkout
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-11 w-full">
                <Link href="/cart" onClick={close}>
                  View cart
                </Link>
              </Button>
              <p className="text-center text-[0.875rem] text-muted-foreground">
                Demo store: no real orders are placed.
              </p>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
