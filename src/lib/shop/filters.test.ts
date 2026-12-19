import { describe, expect, it } from "vitest";

import { products } from "@/data/products";

import {
  DEFAULT_FILTERS,
  PAGE_SIZE,
  filterProducts,
  parseShopParams,
  toShopSearchParams,
} from "./filters";

const parse = (query: string) => parseShopParams(new URLSearchParams(query));

describe("parseShopParams", () => {
  it("returns defaults for an empty query", () => {
    expect(parse("")).toEqual(DEFAULT_FILTERS);
  });

  it("parses valid values", () => {
    expect(
      parse("q=mug&category=cups&glaze=iron&min=10000&max=60000&sort=price-asc&page=2"),
    ).toEqual({
      q: "mug",
      category: "cups",
      glaze: "iron",
      minPrice: 10_000,
      maxPrice: 60_000,
      sort: "price-asc",
      page: 2,
    });
  });

  it("ignores or clamps invalid values (including the retired rating sort)", () => {
    expect(parse("sort=rating").sort).toBe("featured");
    expect(parse("glaze=celadon").glaze).toBeNull();
    expect(parse("category=toys&sort=random&min=-5&max=9999999&page=abc")).toEqual({
      ...DEFAULT_FILTERS,
      maxPrice: 120_000,
    });
    expect(parse("min=80000&max=20000")).toMatchObject({
      minPrice: 20_000,
      maxPrice: 80_000,
    });
  });

  it("round-trips through toShopSearchParams", () => {
    const filters = parse(
      "q=vase&category=vases&glaze=laterite&max=100000&sort=price-desc",
    );
    expect(parseShopParams(toShopSearchParams(filters))).toEqual(filters);
    expect(toShopSearchParams(DEFAULT_FILTERS).toString()).toBe("");
  });
});

describe("filterProducts", () => {
  it("filters by category", () => {
    const result = filterProducts(products, { ...DEFAULT_FILTERS, category: "pouring" });
    expect(result).toHaveLength(4);
    expect(result.every((p) => p.category === "pouring")).toBe(true);
  });

  it("searches name, tagline, tags and glaze names with every term", () => {
    const names = filterProducts(products, {
      ...DEFAULT_FILTERS,
      q: "coffee filter",
    }).map((p) => p.name);
    expect(names).toEqual(["Pour-over dripper"]);
    const laterite = filterProducts(products, { ...DEFAULT_FILTERS, q: "laterite" });
    expect(laterite.length).toBeGreaterThan(0);
    expect(
      laterite.every((p) => p.variants.options.some((o) => o.id === "laterite")),
    ).toBe(true);
  });

  it("filters by price range in naira (prices are kobo)", () => {
    const result = filterProducts(products, {
      ...DEFAULT_FILTERS,
      minPrice: 20_000,
      maxPrice: 40_000,
    });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.price >= 2_000_000 && p.price <= 4_000_000)).toBe(true);
  });

  it("sorts by price", () => {
    const asc = filterProducts(products, { ...DEFAULT_FILTERS, sort: "price-asc" });
    expect(asc.map((p) => p.price)).toEqual(
      [...asc.map((p) => p.price)].sort((a, b) => a - b),
    );
    const desc = filterProducts(products, { ...DEFAULT_FILTERS, sort: "price-desc" });
    expect(desc[0].price).toBe(Math.max(...products.map((p) => p.price)));
  });

  it("puts featured products first by default", () => {
    const result = filterProducts(products, DEFAULT_FILTERS);
    const featuredCount = products.filter((p) => p.featured).length;
    expect(result.slice(0, featuredCount).every((p) => p.featured)).toBe(true);
  });

  it("filters by glaze, alone and with a category", () => {
    const laterite = filterProducts(products, { ...DEFAULT_FILTERS, glaze: "laterite" });
    expect(laterite.length).toBeGreaterThan(0);
    expect(laterite.length).toBeLessThan(products.length);
    for (const product of laterite) {
      expect(product.variants.options.map((option) => option.id)).toContain("laterite");
    }
    const lateriteVases = filterProducts(products, {
      ...DEFAULT_FILTERS,
      category: "vases",
      glaze: "laterite",
    });
    expect(lateriteVases.map((product) => product.slug).sort()).toEqual([
      "bud-vase-14",
      "lidded-jar-1-2-litres",
    ]);
  });

  it("fits the whole catalogue on one page of 12 plus one load-more", () => {
    expect(PAGE_SIZE).toBe(12);
    expect(Math.ceil(products.length / PAGE_SIZE)).toBe(2);
  });

  it("does not mutate the input array", () => {
    const copy = [...products];
    filterProducts(products, { ...DEFAULT_FILTERS, sort: "price-desc" });
    expect(products).toEqual(copy);
  });
});
