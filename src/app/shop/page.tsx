import type { Metadata } from "next";
import { Suspense } from "react";

import { ProductGridSkeleton } from "@/components/product/product-grid-skeleton";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Shop all products",
  description:
    "Browse the full Kestrel & Co. demo catalogue: homeware, kitchen tools, desk essentials and outdoor gear.",
};

function ShopFallback() {
  return (
    <div className="grid gap-6" aria-busy="true">
      <div className="flex gap-2 overflow-hidden py-1">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-11 w-24 shrink-0 rounded-full" />
        ))}
      </div>
      <Skeleton className="h-11 w-full rounded-full" />
      <Skeleton className="h-6 w-48" />
      <ProductGridSkeleton count={8} />
      <span className="sr-only">Loading products…</span>
    </div>
  );
}

export default function ShopPage() {
  return (
    <div className="wrap pt-8 md:pt-12">
      <header className="mb-8 grid gap-3">
        <h1 className="text-title">Shop everything</h1>
        <p className="text-lead max-w-xl text-muted-foreground">
          Sixteen fictional products for the home, kitchen, desk and outdoors.
        </p>
      </header>
      <Suspense fallback={<ShopFallback />}>
        <ShopBrowser />
      </Suspense>
    </div>
  );
}
