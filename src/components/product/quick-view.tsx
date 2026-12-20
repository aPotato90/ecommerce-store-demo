"use client";

import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/shop/types";

import { BuyForm, type BuySelection } from "./buy-form";
import { ProductPhoto } from "./product-photo";

/** "Quick view" pill on a product tile: choose options and add without leaving the grid. */
export function QuickViewButton({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          aria-label={`Quick view ${product.name}`}
        >
          Quick view
        </Button>
      </DialogTrigger>
      {open && <QuickViewContent product={product} onClose={() => setOpen(false)} />}
    </Dialog>
  );
}

function QuickViewContent({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const photoRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<BuySelection>({
    variantId: product.variants?.options[0]?.id ?? null,
    quantity: 1,
  });

  return (
    <DialogContent className="max-w-4xl p-0">
      <div className="grid md:grid-cols-2">
        <div ref={photoRef}>
          <ProductPhoto product={product} sizes="(min-width: 768px) 448px, 100vw" />
        </div>
        <div className="grid content-start gap-6 p-6 md:p-8">
          <div className="grid gap-2 pr-10">
            <DialogTitle className="text-3xl leading-tight">{product.name}</DialogTitle>
            <p className="text-xl tabular-nums">
              <span className="sr-only">Price: </span>
              {formatPrice(product.price)}
            </p>
            <DialogDescription>{product.tagline}</DialogDescription>
          </div>
          <BuyForm
            product={product}
            selection={selection}
            onSelectionChange={setSelection}
            getOrigin={() => photoRef.current}
          />
          <Link
            href={`/shop/${product.slug}`}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 justify-self-start rounded-full font-medium underline-offset-4 hover:underline"
          >
            Full details <ArrowRightIcon aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </DialogContent>
  );
}
