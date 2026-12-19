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

/** The glaze test tile renders (320×400). */
export function tilePath(glaze: GlazeId): string {
  return `/stills/tile-${glaze}.jpg`;
}

export function defaultGlaze(product: Product): GlazeId {
  return product.variants.options[0].id;
}

/** Plates and bowls are shot from higher up so their faces show (stills and 3D alike). */
export function usesFlatFraming(product: Pick<Product, "category" | "model">): boolean {
  return (
    product.category === "bowls" &&
    product.model.parts.some((part) => part.type === "vessel" && part.flat === true)
  );
}

/** Camera framing shared by `scripts/render-stills.mjs` and the live viewer. */
export const FRAMING = {
  fov: 26,
  yaw: -0.35,
  piece: { fill: 0.72, elevation: 12, topElevation: 42 },
  flat: { fill: 0.9, elevation: 38, topElevation: 70 },
  wheel: { fill: 0.8, elevation: 10, topElevation: 42 },
} as const;
