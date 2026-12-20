import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckIcon, ChevronRightIcon, PlusIcon } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import { ProductPurchase } from "@/components/product/product-purchase";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import {
  getAllProducts,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/shop/catalogue";
import { FLAT_SHIPPING, FREE_SHIPPING_THRESHOLD } from "@/lib/shop/pricing";
import { CATEGORY_LABELS } from "@/lib/shop/types";

export function generateStaticParams() {
  return getAllProducts().map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const description = `${product.tagline} ${formatPrice(product.price)} at Kestrel & Co. (demo store).`;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: { title: product.name, description, type: "website" },
  };
}

// The static shell (layout + skeleton) renders instantly on navigation; the product itself
// depends on the URL, so it resolves inside a Suspense boundary.
export default function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  return (
    <div className="wrap pt-6 md:pt-10">
      <Suspense fallback={<ProductPageSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </div>
  );
}

function ProductPageSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="mb-6 h-4 w-48" />
      <div className="grid gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
        <Skeleton className="aspect-[4/5] w-full rounded-none" />
        <div className="space-y-4">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
      <span className="sr-only">Loading product…</span>
    </div>
  );
}

async function ProductDetails({
  params,
}: {
  params: PageProps<"/shop/[slug]">["params"];
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = getRelatedProducts(product);
  const categoryLabel = CATEGORY_LABELS[product.category];

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-[0.9375rem]">
        <ol className="flex flex-wrap items-center gap-1 text-muted-foreground">
          <li>
            <Link href="/shop" className="rounded-sm hover:text-foreground">
              Shop
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRightIcon className="size-4" />
          </li>
          <li>
            <Link
              href={`/shop?category=${product.category}`}
              className="rounded-sm hover:text-foreground"
            >
              {categoryLabel}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRightIcon className="size-4" />
          </li>
          <li>
            <span aria-current="page" className="text-foreground">
              {product.name}
            </span>
          </li>
        </ol>
      </nav>

      <ProductPurchase
        product={product}
        intro={
          <div className="grid gap-3">
            <h1 className="text-title">{product.name}</h1>
            <p className="text-2xl tabular-nums">
              <span className="sr-only">Price: </span>
              {formatPrice(product.price)}
            </p>
            <p className="text-lead text-muted-foreground">{product.tagline}</p>
          </div>
        }
      >
        <div className="grid gap-2">
          <details className="group rounded-2xl bg-card" open>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
              Details
              <PlusIcon
                aria-hidden="true"
                className="size-5 transition-transform duration-200 group-open:rotate-45"
              />
            </summary>
            <div className="grid gap-3 px-5 pb-5 text-muted-foreground">
              <p>{product.description}</p>
              <ul className="grid gap-1.5">
                {product.details.map((detail) => (
                  <li key={detail} className="flex gap-2">
                    <CheckIcon aria-hidden="true" className="mt-1 size-4 shrink-0" />
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          </details>
          <details className="group rounded-2xl bg-card">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
              Delivery and returns
              <PlusIcon
                aria-hidden="true"
                className="size-5 transition-transform duration-200 group-open:rotate-45"
              />
            </summary>
            <div className="grid gap-2 px-5 pb-5 text-muted-foreground">
              <p>
                Free delivery on orders of {formatPrice(FREE_SHIPPING_THRESHOLD)} or more,
                otherwise {formatPrice(FLAT_SHIPPING)}.
              </p>
              <p>
                This is a demo store: nothing ships, and payments run in Paystack test
                mode.
              </p>
            </div>
          </details>
        </div>
      </ProductPurchase>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="section-gap">
          <h2 id="related-heading" className="text-title mb-8">
            Goes well with
          </h2>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4">
            {related.map((item) => (
              <li key={item.id} className="flex">
                <ProductCard product={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
