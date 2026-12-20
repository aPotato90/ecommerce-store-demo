"use client";

import Link from "next/link";
import { useState } from "react";

import { SaveButton } from "@/components/saved/save-button";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

import { CARD_SIZES, ProductPhoto } from "./product-photo";
import { QuickViewButton } from "./quick-view";
import { StockBadge } from "./stock-badge";

/**
 * Product tile. With a mouse, hovering swaps to the in-use photo (loaded on first hover);
 * on touch screens the two photos sit in a swipeable strip. The whole tile links to the
 * product; save and quick view sit above that link.
 */
export function ProductCard({
  product,
  headingLevel = "h3",
  priority = false,
  sizes = CARD_SIZES,
}: {
  product: Product;
  headingLevel?: "h2" | "h3" | "h4";
  priority?: boolean;
  sizes?: string;
}) {
  const Heading = headingLevel;
  const [altReady, setAltReady] = useState(false);
  const href = `/shop/${product.slug}`;

  return (
    <article
      className="group/card relative flex w-full flex-col"
      onPointerEnter={() => setAltReady(true)}
      onFocus={() => setAltReady(true)}
      data-product-id={product.id}
    >
      <div className="relative" data-fly-origin="">
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          className="relative z-[1] no-scrollbar flex snap-x snap-mandatory overflow-x-auto pointer-fine:block pointer-fine:overflow-hidden"
        >
          <ProductPhoto
            product={product}
            decorative
            priority={priority}
            sizes={sizes}
            className="shrink-0 snap-start"
            imageClassName="transition-transform duration-500 ease-(--ease-out-quint) pointer-fine:group-hover/card:scale-[1.03] motion-reduce:transform-none"
          />
          {altReady && (
            <ProductPhoto
              product={product}
              role="alt"
              decorative
              sizes={sizes}
              className="shrink-0 snap-start pointer-fine:absolute pointer-fine:inset-0 pointer-fine:opacity-0 pointer-fine:transition-opacity pointer-fine:duration-300 pointer-fine:group-hover/card:opacity-100"
            />
          )}
        </Link>
        <div className="pointer-events-none absolute top-2 left-2 z-[2] flex gap-1.5">
          <StockBadge stock={product.stock} />
        </div>
        <SaveButton
          product={product}
          size="icon"
          className="absolute top-2 right-2 z-[2]"
        />
        <div
          className={cn(
            "absolute inset-x-2 bottom-2 z-[2] hidden justify-center pointer-fine:flex",
            "translate-y-1 opacity-0 transition-[opacity,transform] duration-200 ease-(--ease-out-quint)",
            "group-hover/card:translate-y-0 group-hover/card:opacity-100 focus-within:translate-y-0 focus-within:opacity-100",
          )}
        >
          <QuickViewButton product={product} />
        </div>
      </div>
      <div className="grid pt-3">
        <Heading className="text-[1.0625rem] leading-snug font-medium tracking-normal">
          <Link
            href={href}
            className="rounded-sm after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring"
          >
            {product.name}
          </Link>
        </Heading>
        <p className="shrink-0 tabular-nums">
          <span className="sr-only">Price: </span>
          {formatPrice(product.price)}
        </p>
      </div>
      <p className="line-clamp-1 text-[0.9375rem] text-muted-foreground">
        {product.tagline}
      </p>
    </article>
  );
}
