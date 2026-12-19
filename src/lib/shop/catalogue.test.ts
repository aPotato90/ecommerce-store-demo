import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { products } from "@/data/products";

import {
  getProductBySlug,
  getRelatedProducts,
  maxQuantityFor,
  resolveCartItems,
} from "./catalogue";
import { GLAZES } from "./glazes";
import { catalogueSchema } from "./schemas";
import { stillsFor } from "./stills";
import { CATEGORIES } from "./types";

describe("catalogue data", () => {
  it("matches the product schema", () => {
    expect(() => catalogueSchema.parse(products)).not.toThrow();
  });

  it("has 16 stoneware pieces, 4 per category", () => {
    expect(products).toHaveLength(16);
    for (const category of CATEGORIES) {
      expect(products.filter((p) => p.category === category)).toHaveLength(4);
    }
  });

  it("has unique ids and slugs, and three distinct known glazes per piece", () => {
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
    for (const product of products) {
      const ids = product.variants.options.map((o) => o.id);
      expect(new Set(ids).size).toBe(3);
      for (const option of product.variants.options) {
        expect(GLAZES[option.id].label).toBe(option.label);
      }
    }
  });

  it("prices everything in kobo between ₦5,000 and ₦120,000", () => {
    for (const product of products) {
      expect(Number.isInteger(product.price)).toBe(true);
      expect(product.price).toBeGreaterThanOrEqual(500_000);
      expect(product.price).toBeLessThanOrEqual(12_000_000);
    }
  });

  it("keeps the stock cases the tests rely on: one sold out, low stock, plenty", () => {
    expect(products.filter((p) => p.stock === 0).map((p) => p.slug)).toEqual([
      "side-plate-20",
    ]);
    expect(getProductBySlug("serving-bowl-28")?.stock).toBe(3);
    expect(products.filter((p) => p.stock >= 10).length).toBeGreaterThan(8);
  });

  it("gives every piece realistic sizes and a model that matches its height", () => {
    for (const product of products) {
      const { spec, model } = product;
      expect(spec.height).toBeGreaterThan(15);
      expect(spec.weight).toBeGreaterThan(100);
      // The tallest point of the 3D model is within 15% of the stated height.
      const top = Math.max(
        ...model.parts.flatMap((part) =>
          part.type === "vessel"
            ? part.outer.map(([, y]) => y + (part.offset?.[1] ?? 0))
            : part.type === "handle"
              ? [part.y1 + (part.offset?.[1] ?? 0)]
              : [part.to[1]],
        ),
      );
      expect(Math.abs(top * 10 - spec.height) / spec.height).toBeLessThan(0.15);
    }
  });

  it("has a committed still for every glaze and the top view", () => {
    for (const product of products) {
      for (const still of stillsFor(product)) {
        expect(existsSync(join(process.cwd(), "public", still.path)), still.path).toBe(
          true,
        );
      }
    }
  });

  it("uses only fictional branding", () => {
    const text = JSON.stringify(products).toLowerCase();
    expect(text).not.toContain("northwind");
  });
});

describe("catalogue helpers", () => {
  it("finds products by slug", () => {
    expect(getProductBySlug("carafe-1-litre")?.id).toBe("prd_carafe");
    expect(getProductBySlug("does-not-exist")).toBeUndefined();
  });

  it("returns related products without the product itself", () => {
    const carafe = getProductBySlug("carafe-1-litre")!;
    const related = getRelatedProducts(carafe);
    expect(related.length).toBeGreaterThan(0);
    expect(related.length).toBeLessThanOrEqual(4);
    expect(related.some((p) => p.id === carafe.id)).toBe(false);
  });

  it("caps max quantity at stock and the per-line limit", () => {
    expect(maxQuantityFor(getProductBySlug("serving-bowl-28")!)).toBe(3);
    expect(maxQuantityFor(getProductBySlug("mug-350")!)).toBe(10);
    expect(maxQuantityFor(getProductBySlug("side-plate-20")!)).toBe(0);
  });
});

describe("resolveCartItems", () => {
  it("prices lines from the catalogue", () => {
    const [line] = resolveCartItems([
      { productId: "prd_carafe", variantId: "ash", quantity: 2 },
    ]);
    expect(line.unitPrice).toBe(5_400_000);
    expect(line.variant?.label).toBe("Ash");
    expect(line.quantity).toBe(2);
  });

  it("drops unknown products, bad or missing glazes and sold-out items", () => {
    const lines = resolveCartItems([
      { productId: "prd_nope", variantId: null, quantity: 1 },
      { productId: "prd_carafe", variantId: "laterite", quantity: 1 },
      { productId: "prd_carafe", variantId: null, quantity: 1 },
      { productId: "prd_side_plate", variantId: "ash", quantity: 1 },
    ]);
    expect(lines).toEqual([]);
  });

  it("merges duplicate lines and clamps to stock", () => {
    const lines = resolveCartItems([
      { productId: "prd_serving_bowl", variantId: "ash", quantity: 2 },
      { productId: "prd_serving_bowl", variantId: "ash", quantity: 2 },
    ]);
    expect(lines).toHaveLength(1);
    expect(lines[0].quantity).toBe(3);
  });
});
