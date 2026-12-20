"use client";

import Link from "next/link";
import { useMemo } from "react";

import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { products } from "@/data/products";
import { pluralize } from "@/lib/format";

import { useSaved } from "./saved-provider";

export function SavedView() {
  const { ids, hydrated } = useSaved();
  const saved = useMemo(() => {
    const byId = new Map(products.map((product) => [product.id, product]));
    return ids.map((id) => byId.get(id)).filter((product) => product !== undefined);
  }, [ids]);

  // Saved items live in this browser, so the server renders an empty, fixed-height area.
  if (!hydrated) return <div className="min-h-[60vh]" aria-busy="true" />;

  if (saved.length === 0) {
    return (
      <div className="min-h-[60vh]">
        <div className="grid justify-items-center gap-4 rounded-2xl bg-card px-6 py-16 text-center">
          <h2 className="text-2xl">Nothing saved yet</h2>
          <p className="max-w-sm text-muted-foreground">
            Tap the heart on any product to keep it here for later.
          </p>
          <Button asChild>
            <Link href="/shop">Browse the shop</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-[60vh] content-start gap-6">
      <p className="text-[0.9375rem] text-muted-foreground">
        {pluralize(saved.length, "item")}
      </p>
      <ul
        aria-label="Saved products"
        className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4"
      >
        {saved.map((product) => (
          <li key={product.id} className="flex">
            <ProductCard product={product} headingLevel="h2" />
          </li>
        ))}
      </ul>
    </div>
  );
}
