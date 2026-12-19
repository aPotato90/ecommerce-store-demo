import type { GlazeId, Product } from "./types";

/** Still renders live in /public/stills and are made by `npm run render:stills`. */
export const STILL_WIDTH = 960;
export const STILL_HEIGHT = 1200;

export type StillAngle = "front" | "top";

export function stillPath(
  slug: string,
  glaze: GlazeId,
  angle: StillAngle = "front",
): string {
  return `/stills/${slug}-${glaze}${angle === "top" ? "-top" : ""}.jpg`;
}

/** Every still the site uses: each glaze from the front, the default glaze from above. */
export function stillsFor(
  product: Product,
): { glaze: GlazeId; angle: StillAngle; path: string }[] {
  const [first] = product.variants.options;
  return [
    ...product.variants.options.map((option) => ({
      glaze: option.id,
      angle: "front" as const,
      path: stillPath(product.slug, option.id),
    })),
    {
      glaze: first.id,
      angle: "top" as const,
      path: stillPath(product.slug, first.id, "top"),
    },
  ];
}

export function defaultGlaze(product: Product): GlazeId {
  return product.variants.options[0].id;
}
