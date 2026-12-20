"use client";

import { CheckIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { useCart } from "@/components/cart/cart-provider";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { SaveButton } from "@/components/saved/save-button";
import { Button } from "@/components/ui/button";
import { maxQuantityFor } from "@/lib/shop/catalogue";
import type { Product } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

export type BuySelection = { variantId: string | null; quantity: number };

/**
 * Variant pills, quantity, add-to-cart and save. Controlled from outside so the product
 * page's sticky phone bar can add the same selection.
 */
export function BuyForm({
  product,
  selection,
  onSelectionChange,
  getOrigin,
  addButtonRef,
  onAdded,
}: {
  product: Product;
  selection: BuySelection;
  onSelectionChange: (next: BuySelection) => void;
  /** Element the fly-to-cart animation starts from. */
  getOrigin?: () => Element | null;
  addButtonRef?: React.Ref<HTMLButtonElement>;
  onAdded?: () => void;
}) {
  const id = useId();
  const { addItem } = useCart();
  const [added, flashAdded] = useAddedFlash();
  const options = product.variants?.options ?? [];
  const max = maxQuantityFor(product);
  const soldOut = max === 0;
  const selected = options.find((option) => option.id === selection.variantId);
  const variantName = product.variants?.kind === "size" ? "Size" : "Colour";

  return (
    <form
      className="grid gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (soldOut) return;
        if (addItem(product, selection.variantId, selection.quantity, getOrigin?.())) {
          flashAdded();
          onAdded?.();
        }
      }}
    >
      {product.variants && (
        <fieldset>
          <legend className="mb-3 font-medium">
            {variantName}: <span className="font-normal">{selected?.label}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {options.map((option) => {
              const checked = option.id === selection.variantId;
              return (
                <label
                  key={option.id}
                  className={cn(
                    "flex h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-[0.9375rem] transition-[background-color,color,transform] duration-150 active:scale-[0.97] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
                    checked
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary hover:bg-muted",
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-variant`}
                    value={option.id}
                    checked={checked}
                    onChange={() =>
                      onSelectionChange({ ...selection, variantId: option.id })
                    }
                    className="sr-only"
                  />
                  {option.swatch && (
                    <span
                      aria-hidden="true"
                      className="size-4 rounded-full ring-1 ring-black/15 ring-inset dark:ring-white/25"
                      style={{ backgroundColor: option.swatch }}
                    />
                  )}
                  {option.label}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {!soldOut && (
            <QuantityStepper
              value={selection.quantity}
              max={max}
              onChange={(quantity) => onSelectionChange({ ...selection, quantity })}
              itemName={product.name}
              className="shrink-0"
            />
          )}
          <SaveButton product={product} variant="outline" className="shrink-0" />
          <Button
            ref={addButtonRef}
            type="submit"
            size="lg"
            className="h-11 min-w-40 flex-1 px-5 text-base"
            disabled={soldOut}
          >
            {soldOut ? (
              "Sold out"
            ) : (
              <span className="grid">
                <span
                  className={cn(
                    "col-start-1 row-start-1 transition-[opacity,transform] duration-200",
                    added && "-translate-y-2 opacity-0",
                  )}
                >
                  Add to cart
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "col-start-1 row-start-1 flex items-center justify-center gap-1.5 transition-[opacity,transform] duration-200",
                    !added && "translate-y-2 opacity-0",
                  )}
                >
                  <CheckIcon className="size-4.5" /> Added
                </span>
              </span>
            )}
          </Button>
        </div>
        <p className="text-[0.9375rem] text-muted-foreground">
          {soldOut
            ? "Out of stock in our demo warehouse."
            : product.stock <= 5
              ? `Only ${product.stock} left. Limit ${max} per order.`
              : `In stock. Limit ${max} per order.`}
        </p>
      </div>
    </form>
  );
}

/** A short-lived "Added" state for the add button. */
function useAddedFlash(): [boolean, () => void] {
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return [
    added,
    () => {
      setAdded(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setAdded(false), 1600);
    },
  ];
}
