import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import { ProductPhoto } from "@/components/product/product-photo";
import { ScrollRow } from "@/components/shop/scroll-row";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import {
  getFeaturedProducts,
  getProductBySlug,
  getProductsByCategory,
} from "@/lib/shop/catalogue";
import { FLAT_SHIPPING, FREE_SHIPPING_THRESHOLD } from "@/lib/shop/pricing";
import {
  CATEGORIES,
  CATEGORY_BLURBS,
  CATEGORY_LABELS,
  type Category,
  type Product,
} from "@/lib/shop/types";

/** The hero mosaic: three columns, the middle one offset, running off the right edge. */
const MOSAIC: string[][] = [
  ["halden-table-lamp", "speckled-stoneware-mug-pair"],
  ["aster-ceramic-vase", "waxed-canvas-daypack", "walnut-monitor-riser"],
  ["slow-morning-pour-over-set", "harbor-rechargeable-lantern"],
];

/** Each room is a full colour field; text, links and focus rings take the room's ink. */
function roomStyle(category: Category): React.CSSProperties {
  const field = `var(--room-${category})`;
  const ink = `var(--room-${category}-ink)`;
  return {
    background: field,
    color: ink,
    ["--muted-foreground" as string]: `color-mix(in srgb, ${ink} 82%, ${field})`,
    ["--ring" as string]: ink,
  };
}

const facts = [
  {
    title: `Free delivery from ${formatPrice(FREE_SHIPPING_THRESHOLD).replace(".00", "")}`,
    body: `Below that, a flat ${formatPrice(FLAT_SHIPPING).replace(".00", "")}. In this demo nothing actually ships.`,
  },
  {
    title: "30 days to change your mind",
    body: "A fictional returns policy for a fictional shop. The cart and checkout are real code.",
  },
  {
    title: "Test-mode checkout",
    body: "Payments run through Paystack in test mode, in naira. No real money moves.",
  },
];

function MosaicTile({ product, priority }: { product: Product; priority?: boolean }) {
  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group/tile block"
      tabIndex={-1}
      aria-hidden="true"
    >
      <ProductPhoto
        product={product}
        decorative
        priority={priority}
        sizes="(min-width: 768px) 17vw, 40vw"
        imageClassName="transition-transform duration-500 ease-(--ease-out-quint) group-hover/tile:scale-[1.03] motion-reduce:transform-none"
      />
    </Link>
  );
}

export default function HomePage() {
  const featured = getFeaturedProducts();
  const mosaic = MOSAIC.map((column) =>
    column.map((slug) => getProductBySlug(slug)).filter((p) => p !== undefined),
  );

  return (
    <>
      <section aria-labelledby="hero-heading" className="overflow-hidden">
        <div className="wrap grid items-center gap-10 pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:pt-16">
          <div className="grid max-w-xl gap-6">
            <h1 id="hero-heading" className="text-display">
              Things worth keeping.
            </h1>
            <p className="text-lead max-w-md text-muted-foreground">
              Small-batch goods for the home, kitchen, desk and outdoors, made to be used
              every day.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/shop">
                  Shop everything <ArrowRightIcon aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="#rooms">Shop by room</Link>
              </Button>
            </div>
          </div>
          <div className="-mr-[18vw] grid grid-cols-3 items-start gap-2 md:-mr-[12vw] md:gap-3">
            {mosaic.map((column, i) => (
              <div
                key={i}
                className={
                  i === 1 ? "grid gap-2 md:gap-3" : "mt-10 grid gap-2 md:mt-16 md:gap-3"
                }
              >
                {column.map((product, j) => (
                  <MosaicTile
                    key={product.id}
                    product={product}
                    priority={i === 1 && j === 0}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="season-heading" className="section-gap">
        <div className="wrap mb-2 flex items-end justify-between gap-4 md:-mb-12">
          <h2 id="season-heading" className="text-title">
            Picked for this season
          </h2>
        </div>
        <ScrollRow label="Picked for this season">
          {featured.map((product) => (
            <li
              key={product.id}
              className="flex w-[68vw] shrink-0 snap-start sm:w-[42vw] md:w-[30vw] lg:w-[22vw]"
            >
              <ProductCard
                product={product}
                sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 68vw"
              />
            </li>
          ))}
        </ScrollRow>
      </section>

      <div id="rooms" className="section-gap scroll-mt-20">
        <h2 className="sr-only">Shop by room</h2>
        {CATEGORIES.map((category) => {
          const items = getProductsByCategory(category).slice(0, 4);
          return (
            <section
              key={category}
              aria-labelledby={`room-${category}`}
              style={roomStyle(category)}
              className="py-14 md:py-20"
            >
              <div className="wrap">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-12">
                  <div className="grid max-w-xl gap-3">
                    <h3 id={`room-${category}`} className="text-title">
                      {CATEGORY_LABELS[category]}
                    </h3>
                    <p className="text-lead text-muted-foreground">
                      {CATEGORY_BLURBS[category]}
                    </p>
                  </div>
                  <Link
                    href={`/shop?category=${category}`}
                    className="inline-flex h-11 items-center gap-2 rounded-full px-5 font-medium ring-1 ring-current transition-colors hover:bg-[color-mix(in_srgb,currentColor_12%,transparent)]"
                  >
                    All {CATEGORY_LABELS[category].toLowerCase()}
                    <ArrowRightIcon aria-hidden="true" className="size-4" />
                  </Link>
                </div>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-4">
                  {items.map((product) => (
                    <li key={product.id} className="flex">
                      <ProductCard product={product} headingLevel="h4" />
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>

      <section aria-labelledby="delivery-heading" className="wrap section-gap">
        <h2 id="delivery-heading" className="text-title mb-10 max-w-xl">
          Delivery and returns
        </h2>
        <ul className="grid gap-8 md:grid-cols-3">
          {facts.map((fact) => (
            <li key={fact.title} className="grid content-start gap-2">
              <p className="text-2xl font-medium tracking-[-0.02em]">{fact.title}</p>
              <p className="text-muted-foreground">{fact.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
