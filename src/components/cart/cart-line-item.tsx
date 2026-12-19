"use client";

import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { ResolvedCartLine } from "@/lib/shop/catalogue";
import { defaultGlaze, STILL_HEIGHT, STILL_WIDTH, stillPath } from "@/lib/shop/stills";
import { cn } from "@/lib/utils";

import { useCart } from "./cart-provider";
import { QuantityStepper } from "./quantity-stepper";

export function CartLineItem({
  line,
  lineTotal,
  compact = false,
  onNavigate,
}: {
  line: ResolvedCartLine;
  lineTotal: number;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const { updateQuantity, removeItem } = useCart();
  const { product, variant, quantity, maxQuantity } = line;

  return (
    <li className="flex gap-3 py-4 sm:gap-4 [&+li]:tone-bar-top">
      <Link
        href={`/shop/${product.slug}`}
        onClick={onNavigate}
        tabIndex={-1}
        aria-hidden="true"
        className={cn(
          "shrink-0 self-start overflow-hidden bg-surface",
          compact ? "w-20" : "w-24 sm:w-28",
        )}
      >
        <Image
          src={stillPath(product.slug, variant?.id ?? defaultGlaze(product))}
          alt=""
          width={STILL_WIDTH}
          height={STILL_HEIGHT}
          sizes="112px"
          className="h-auto w-full"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-base leading-snug font-medium tracking-normal">
              <Link
                href={`/shop/${product.slug}`}
                onClick={onNavigate}
                className="hover:underline"
              >
                {product.name}
              </Link>
            </h3>
            {variant && (
              <p className="text-step-small text-muted-foreground">
                Glaze: {variant.label}
              </p>
            )}
            <p className="text-step-small text-muted-foreground">
              {formatPrice(line.unitPrice)} each
            </p>
          </div>
          <p className="font-medium whitespace-nowrap">{formatPrice(lineTotal)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <QuantityStepper
            value={quantity}
            max={maxQuantity}
            itemName={product.name}
            onChange={(next) => updateQuantity(line.key, next)}
          />
          <Button
            type="button"
            variant="link"
            onClick={() => removeItem(line.key)}
            className="px-0 text-foreground underline"
          >
            Remove<span className="sr-only"> {product.name}</span>
          </Button>
        </div>
        {quantity >= maxQuantity && (
          <p className="text-step-small text-muted-foreground">
            {maxQuantity < 10
              ? `Only ${maxQuantity} in stock.`
              : "Maximum per order reached."}
          </p>
        )}
      </div>
    </li>
  );
}
