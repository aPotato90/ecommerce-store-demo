"use client";

import { useEffect, useRef, useState } from "react";

import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { maxQuantityFor } from "@/lib/shop/catalogue";
import type { Product } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

import { BuyForm, type BuySelection } from "./buy-form";
import { ProductGallery } from "./product-gallery";

/**
 * Gallery + buy box for the product page. Server-rendered copy comes in as `intro` (above
 * the form) and `children` (below it). On phones a bar with the add button slides up once
 * the main one scrolls out of view.
 */
export function ProductPurchase({
  product,
  intro,
  children,
}: {
  product: Product;
  intro: React.ReactNode;
  children?: React.ReactNode;
}) {
  const { addItem } = useCart();
  const options = product.variants?.options ?? [];
  const [selection, setSelection] = useState<BuySelection>({
    variantId: options[0]?.id ?? null,
    quantity: 1,
  });
  const photoRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const [showBar, setShowBar] = useState(false);
  const soldOut = maxQuantityFor(product) === 0;
  const variant = options.find((o) => o.id === selection.variantId);

  useEffect(() => {
    const button = addRef.current;
    if (!button || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    );
    observer.observe(button);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
        <ProductGallery product={product} photoRef={photoRef} />
        <div className="md:sticky md:top-24 md:self-start">
          <div className="grid gap-6">
            {intro}
            <BuyForm
              product={product}
              selection={selection}
              onSelectionChange={setSelection}
              getOrigin={() => photoRef.current}
              addButtonRef={addRef}
            />
            {children}
          </div>
        </div>
      </div>

      {/* Reserves room so the fixed bar never covers the footer; static, so no layout shift. */}
      <div aria-hidden="true" className="h-20 md:hidden" />
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[transform,visibility] duration-300 ease-(--ease-out-quint) md:hidden",
          showBar ? "visible translate-y-0" : "invisible translate-y-full",
        )}
        data-sticky-buy=""
        inert={!showBar}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{product.name}</p>
            <p className="truncate text-[0.9375rem] text-muted-foreground tabular-nums">
              {formatPrice(product.price)}
              {variant ? `, ${variant.label}` : ""}
              {selection.quantity > 1 ? `, ${selection.quantity} pcs` : ""}
            </p>
          </div>
          <Button
            type="button"
            disabled={soldOut}
            onClick={() =>
              addItem(product, selection.variantId, selection.quantity, photoRef.current)
            }
            aria-label={soldOut ? "Sold out" : `Add ${product.name} to cart`}
          >
            {soldOut ? "Sold out" : "Add to cart"}
          </Button>
        </div>
      </div>
    </>
  );
}
