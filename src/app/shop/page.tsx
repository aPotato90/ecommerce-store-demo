import type { Metadata } from "next";
import { Suspense } from "react";

import { ProductGridSkeleton } from "@/components/product/product-grid-skeleton";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "All stoneware",
  description:
    "Browse the Kestrel & Co. demo catalogue: sixteen fictional stoneware pieces in four glazes, with cups, bowls and plates, pouring pieces and vases.",
};

function ShopFallback() {
  return (
    <div aria-busy="true">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-5 w-14" />
          <Skeleton className="h-11 w-full" />
        </div>
        <div className="space-y-1.5 sm:w-56">
          <Skeleton className="h-5 w-14" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
      <div className="mt-6 hidden gap-x-10 lg:flex">
        <Skeleton className="h-[4.5rem] w-[30rem]" />
        <Skeleton className="h-[4.5rem] w-[24rem]" />
      </div>
      <Skeleton className="mt-8 h-10 w-full bg-transparent" />
      <ProductGridSkeleton />
      <span className="sr-only">Loading pieces…</span>
    </div>
  );
}

/**
 * Awaiting the search params makes this part render on the server at request time (streamed
 * after the static shell), so the first product images are in the HTML instead of waiting for
 * a client-side render.
 */
async function ShopResults({
  searchParams,
}: {
  searchParams: PageProps<"/shop">["searchParams"];
}) {
  await searchParams;
  return <ShopBrowser />;
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="wrap pt-8 pb-[clamp(4.5rem,3rem+7vw,13rem)] md:pt-14">
      <header className="mb-10 grid gap-y-4 md:grid-cols-12 md:items-end md:gap-x-6">
        <h1 className="text-head md:col-span-6">All stoneware</h1>
        <p className="max-w-[62ch] md:col-span-5 md:col-start-8">
          Sixteen fictional pieces from firing 7, each in three of four glazes. Search,
          filters and sort live in the address bar, so any view can be shared.
        </p>
      </header>
      <Suspense fallback={<ShopFallback />}>
        <ShopResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
