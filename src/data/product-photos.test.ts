import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { products } from "./products";
import { PHOTO_CREDITS, PRODUCT_PHOTOS, creditedPhotos } from "./product-photos";

const PUBLIC = join(process.cwd(), "public");
const PRODUCTS_DIR = join(PUBLIC, "products");

describe("product photo slots", () => {
  it("has a main and an alternate slot for every product", () => {
    for (const product of products) {
      const photos = PRODUCT_PHOTOS[product.slug];
      expect(photos, product.slug).toBeDefined();
      expect(photos.main.src).toBe(`/products/${product.slug}-main.jpg`);
      expect(photos.alt.src).toBe(`/products/${product.slug}-alt.jpg`);
      expect(photos.main.alt.length).toBeGreaterThan(5);
      expect(photos.alt.search.length).toBeGreaterThan(5);
    }
    expect(Object.keys(PRODUCT_PHOTOS).sort()).toEqual(
      products.map((p) => p.slug).sort(),
    );
  });

  it("only credits slots that exist, with a link to the photo page", () => {
    const keys = new Set(
      Object.keys(PRODUCT_PHOTOS).flatMap((slug) => [`${slug}-main`, `${slug}-alt`]),
    );
    for (const [key, credit] of Object.entries(PHOTO_CREDITS)) {
      expect(keys.has(key), key).toBe(true);
      expect(credit.photographer.trim()).not.toBe("");
      const host = new URL(credit.url).hostname;
      expect(
        credit.source === "Unsplash"
          ? host.endsWith("unsplash.com")
          : host.endsWith("pexels.com"),
      ).toBe(true);
    }
  });

  it("has a file on disk for every credited photo", () => {
    for (const photo of creditedPhotos()) {
      expect(existsSync(join(PUBLIC, photo.src)), photo.src).toBe(true);
    }
  });

  it("has a credit for every photo file in public/products", () => {
    const files = existsSync(PRODUCTS_DIR)
      ? readdirSync(PRODUCTS_DIR).filter((f) => !f.startsWith(".") && f !== "README.md")
      : [];
    const credited = new Set(
      creditedPhotos().map((p) => p.src.replace("/products/", "")),
    );
    for (const file of files) expect(credited.has(file), file).toBe(true);
  });
});
