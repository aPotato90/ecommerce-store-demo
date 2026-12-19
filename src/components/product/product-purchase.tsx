"use client";

import Image from "next/image";
import { useState } from "react";

import { useCart } from "@/components/cart/cart-provider";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { Button } from "@/components/ui/button";
import { maxQuantityFor } from "@/lib/shop/catalogue";
import { stockLine } from "@/lib/shop/describe";
import {
  STILL_HEIGHT,
  STILL_WIDTH,
  stillPath,
  tilePath,
  usesFlatFraming,
} from "@/lib/shop/stills";
import type { GlazeId, Product } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

import { GlazeTiles } from "./glaze-tiles";
import { PieceStage } from "./piece-stage";

type View = "front" | "top" | "tile";

/**
 * The viewer and the buy column. One client component, so the picture, the 3D view and the
 * glaze tiles share the selected glaze. Server-rendered copy arrives as `heading` and `card`.
 */
export function ProductPurchase({
  product,
  heading,
  card,
}: {
  product: Product;
  heading: React.ReactNode;
  card: React.ReactNode;
}) {
  const { addItem } = useCart();
  const options = product.variants.options;
  const [glaze, setGlaze] = useState<GlazeId>(options[0].id);
  const [quantity, setQuantity] = useState(1);
  const [view, setView] = useState<View>("front");
  const max = maxQuantityFor(product);
  const soldOut = max === 0;
  const label = options.find((option) => option.id === glaze)?.label ?? glaze;
  const flat = usesFlatFraming(product);
  // Only the default glaze has a "from above" still; other glazes show their front still.
  const topStill = stillPath(product.slug, options[0].id, "top");

  const views: { id: View; label: string; src: string }[] = [
    { id: "front", label: "Front", src: stillPath(product.slug, glaze) },
    { id: "top", label: "From above", src: topStill },
    { id: "tile", label: `${label} test tile`, src: tilePath(glaze) },
  ];

  const stillSrc =
    view === "top" && glaze === options[0].id ? topStill : stillPath(product.slug, glaze);

  return (
    <div className="grid gap-y-8 md:grid-cols-12 md:gap-x-6">
      <div className="md:col-span-7">
        <PieceStage
          piece={{ name: product.name, model: product.model, flat }}
          glaze={glaze}
          glazeLabel={label}
          mode="product"
          still={{ src: stillSrc, width: STILL_WIDTH, height: STILL_HEIGHT }}
          alt={`${product.name} in ${label} glaze`}
          sizes="(min-width: 768px) 56vw, 100vw"
          priority
          view={view === "top" ? "top" : "front"}
          hint="Drag to turn it. Pinch or Ctrl + scroll to look closer."
          overlay={
            view === "tile" ? (
              <Image
                src={tilePath(glaze)}
                alt={`${label} glaze test tile`}
                width={320}
                height={400}
                sizes="(min-width: 768px) 56vw, 100vw"
                className="absolute inset-0 h-full w-full bg-surface object-contain"
              />
            ) : undefined
          }
        />
        <div
          role="group"
          aria-label="Views"
          className="mt-3 hidden grid-cols-4 gap-3 sm:grid"
        >
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={view === item.id}
              onClick={() => setView(item.id)}
              className="group text-left"
            >
              <span
                className={cn(
                  "block bg-surface outline-3 outline-offset-3 transition-[outline-color] duration-150 group-focus-visible:outline-ring",
                  view === item.id
                    ? "outline-foreground"
                    : "outline-transparent group-hover:outline-foreground/30",
                )}
              >
                <Image
                  src={item.src}
                  alt=""
                  width={item.id === "tile" ? 320 : STILL_WIDTH}
                  height={item.id === "tile" ? 400 : STILL_HEIGHT}
                  sizes="12vw"
                  className="aspect-[4/5] h-auto w-full object-contain"
                />
              </span>
              <span className="text-step-small mt-2 block">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="md:sticky md:top-20 md:col-span-5 md:col-start-8 md:self-start lg:col-span-4 lg:col-start-9">
        {heading}
        <form
          className="mt-8"
          onSubmit={(event) => {
            event.preventDefault();
            if (!soldOut) addItem(product, glaze, quantity);
          }}
        >
          <GlazeTiles
            legend={
              <>
                Glaze: <strong className="font-semibold">{label}</strong>
              </>
            }
            options={options}
            value={glaze}
            onChange={(next) => {
              setGlaze(next);
              if (view === "top") setView("front");
            }}
            className="max-w-sm"
            legendClassName="text-base"
          />
          <div className="mt-8 grid grid-cols-[minmax(8.5rem,auto)_1fr] gap-3">
            {!soldOut && (
              <QuantityStepper
                value={quantity}
                max={max}
                onChange={setQuantity}
                itemName={product.name}
              />
            )}
            <Button
              type="submit"
              size="xl"
              className={cn("w-full", soldOut && "col-span-2")}
              disabled={soldOut}
            >
              {soldOut ? "Sold out" : "Add to cart"}
            </Button>
          </div>
          <p className="text-step-small mt-3 text-muted-foreground">
            {stockLine(product)}{" "}
            {!soldOut && `Up to ${max} per order. Free delivery over ₦75,000 (demo).`}
          </p>
        </form>
        {card}
      </div>
    </div>
  );
}
