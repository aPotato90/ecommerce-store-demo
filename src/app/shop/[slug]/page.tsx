import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductCard } from "@/components/product/product-card";
import { ProductPurchase } from "@/components/product/product-purchase";
import { Skeleton } from "@/components/ui/skeleton";
import { STUDIO } from "@/data/studio";
import { formatShelfPrice } from "@/lib/format";
import { formatCapacity, formatCm, formatWeight } from "@/lib/shop/describe";
import { GLAZES } from "@/lib/shop/glazes";
import {
  getAllProducts,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/shop/catalogue";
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
  const description = `${product.tagline} ${formatShelfPrice(product.price)} at Kestrel & Co. (demo store, fictional piece).`;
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
    <div className="wrap pt-4 pb-[clamp(4.5rem,3rem+7vw,13rem)]">
      <Suspense fallback={<ProductPageSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </div>
  );
}

function ProductPageSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="mb-5 h-11 w-64" />
      <div className="grid gap-y-8 md:grid-cols-12 md:gap-x-6">
        <Skeleton className="aspect-[4/5] w-full bg-surface md:col-span-7" />
        <div className="space-y-4 md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-14 w-full" />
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

  const related = getRelatedProducts(product, 4);
  const categoryLabel = CATEGORY_LABELS[product.category];
  const { spec } = product;
  const { firing } = STUDIO;
  const kilnCard: [string, string][] = [
    ["Clay", STUDIO.clay],
    ["Size", `${formatCm(spec.height)} tall, ${formatCm(spec.diameter)} across`],
    ...(spec.capacity
      ? ([["Capacity", formatCapacity(spec.capacity)]] as [string, string][])
      : []),
    ["Weight", formatWeight(spec.weight)],
    ["Fired", `Firing ${firing.number}, ${firing.opened}, ${firing.temperature} °C`],
    ["Care", product.care],
  ];
  const relatedHeading =
    product.category === "pouring"
      ? "Pours into"
      : product.category === "cups"
        ? "Goes with"
        : "From the same firing";

  return (
    <>
      <nav aria-label="Breadcrumb" className="text-step-small mb-5 text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-x-2">
          <li>
            <Link
              href="/shop"
              className="inline-flex min-h-11 items-center hover:underline"
            >
              All stoneware
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/shop?category=${product.category}`}
              className="inline-flex min-h-11 items-center hover:underline"
            >
              {categoryLabel}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <span aria-current="page" className="text-foreground">
              {product.name}
            </span>
          </li>
        </ol>
      </nav>

      <ProductPurchase
        product={product}
        heading={
          <>
            <h1 className="text-[clamp(2.25rem,1.5rem+2.6vw,3.5rem)] leading-none tracking-[-0.035em]">
              {product.name}
            </h1>
            <p className="text-lead mt-3">
              <span className="sr-only">Price: </span>
              {formatShelfPrice(product.price)}
            </p>
            <p className="mt-5">{product.description}</p>
          </>
        }
        card={
          <section
            aria-labelledby="kiln-card-heading"
            className="mt-9 bg-surface p-5 text-surface-ink [--ring:var(--surface-ink)]"
          >
            <h2 id="kiln-card-heading" className="font-medium tracking-normal">
              From the kiln card
            </h2>
            <table className="text-step-small mt-2 w-full">
              <caption className="sr-only">Details of the {product.name}</caption>
              <tbody>
                {kilnCard.map(([label, value]) => (
                  <tr key={label}>
                    <th
                      scope="row"
                      className="w-[38%] py-1.5 pr-3 text-left align-top font-normal text-surface-muted"
                    >
                      {label}
                    </th>
                    <td className="py-1.5 align-top">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        }
      />

      <section aria-labelledby="about-heading" className="section-gap">
        <h2 id="about-heading" className="text-head">
          About this piece
        </h2>
        <div className="mt-8">
          <AboutRow title="How it's made">
            <p>{product.making}</p>
          </AboutRow>
          <AboutRow title="The glazes" bar>
            <ul className="space-y-4">
              {product.variants.options.map((option) => (
                <li key={option.id}>
                  <strong className="font-semibold">{option.label}.</strong>{" "}
                  {GLAZES[option.id].description}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-muted-foreground">
              Each piece is dipped by hand, so the line where the glaze stops above the
              bare foot moves a little from piece to piece.
            </p>
          </AboutRow>
          <AboutRow title="Delivery and returns" bar>
            <p>
              Lagos in 2–4 days, elsewhere in Nigeria in 5–8 days, free over ₦75,000.
              Unused pieces can come back within 30 days. This is demo copy: nothing
              ships.
            </p>
          </AboutRow>
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="section-gap">
          <h2 id="related-heading" className="text-head">
            {relatedHeading}
          </h2>
          <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
            {related.map((item) => (
              <li key={item.id} className="flex">
                <ProductCard product={item} sizes="(min-width: 1024px) 23vw, 48vw" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function AboutRow({
  title,
  bar = false,
  children,
}: {
  title: string;
  bar?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={
        "grid gap-y-2 py-7 md:grid-cols-12 md:gap-x-6" + (bar ? " tone-bar-top" : "")
      }
    >
      <h3 className="text-lead md:col-span-4">{title}</h3>
      <div className="max-w-[62ch] md:col-span-7 md:col-start-5">{children}</div>
    </div>
  );
}
