import Image from "next/image";
import Link from "next/link";

import { cardMeta } from "@/lib/shop/describe";
import { formatShelfPrice } from "@/lib/format";
import { defaultGlaze, STILL_HEIGHT, STILL_WIDTH, stillPath } from "@/lib/shop/stills";
import type { GlazeId, Product } from "@/lib/shop/types";

import { GlazeDots } from "./glaze-dots";

export const PRODUCT_CARD_SIZES =
  "(min-width: 1024px) 30vw, (min-width: 768px) 32vw, 48vw";

/** No card chrome: the piece on its backdrop, then words. The whole tile is one link. */
export function ProductCard({
  product,
  headingLevel = "h3",
  sizes = PRODUCT_CARD_SIZES,
  priority = false,
  glaze: preferredGlaze = null,
}: {
  product: Product;
  /** Show the piece in this glaze, if it comes in it (e.g. when the shop is filtered). */
  glaze?: GlazeId | null;
  headingLevel?: "h2" | "h3";
  sizes?: string;
  priority?: boolean;
}) {
  const Heading = headingLevel;
  const glaze =
    preferredGlaze &&
    product.variants.options.some((option) => option.id === preferredGlaze)
      ? preferredGlaze
      : defaultGlaze(product);
  const soldOut = product.stock === 0;
  return (
    <article className="group relative flex w-full flex-col">
      <div className="overflow-hidden bg-surface">
        <Image
          src={stillPath(product.slug, glaze)}
          alt=""
          width={STILL_WIDTH}
          height={STILL_HEIGHT}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          preload={priority}
          className="h-auto w-full transition-transform duration-500 ease-(--ease-out) group-hover:scale-[1.025] motion-reduce:transition-none"
        />
      </div>
      <Heading className="mt-3 text-base leading-snug font-medium tracking-normal">
        <Link
          href={`/shop/${product.slug}`}
          className="group-hover:underline after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring"
        >
          {product.name}
        </Link>
      </Heading>
      <div className="text-step-small flex flex-col gap-x-4 text-muted-foreground sm:flex-row sm:justify-between">
        <p className={soldOut ? "text-foreground" : undefined}>{cardMeta(product)}</p>
        <p className="text-foreground">
          <span className="sr-only">Price: </span>
          {formatShelfPrice(product.price)}
        </p>
      </div>
      <GlazeDots options={product.variants.options} />
    </article>
  );
}
