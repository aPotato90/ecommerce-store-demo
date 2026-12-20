import { describe, expect, it } from "vitest";

import { products } from "@/data/products";

import {
  DEFAULT_FILTERS,
  filterProducts,
  parseShopParams,
  searchProducts,
  toShopSearchParams,
} from "./filters";

const parse = (query: string) => parseShopParams(new URLSearchParams(query));

describe("parseShopParams", () => {
  it("returns defaults for an empty query", () => {
    expect(parse("")).toEqual(DEFAULT_FILTERS);
  });

  it("parses valid values", () => {
    expect(
      parse("q=mug&category=kitchen&min=10000&max=60000&sort=price-asc&page=2"),
    ).toEqual({
      q: "mug",
      category: "kitchen",
      minPrice: 10_000,
      maxPrice: 60_000,
      sort: "price-asc",
      page: 2,
    });
  });

  it("ignores or clamps invalid values", () => {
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
    const filters = parse("q=lamp&category=home&max=100000&sort=name");
    expect(parseShopParams(toShopSearchParams(filters))).toEqual(filters);
    expect(toShopSearchParams(DEFAULT_FILTERS).toString()).toBe("");
  });
});

describe("filterProducts", () => {
  it("filters by category", () => {
    const result = filterProducts(products, { ...DEFAULT_FILTERS, category: "desk" });
    expect(result).toHaveLength(4);
    expect(result.every((p) => p.category === "desk")).toBe(true);
  });

  it("searches name, tagline and tags with every term", () => {
    const names = filterProducts(products, { ...DEFAULT_FILTERS, q: "coffee glass" }).map(
      (p) => p.name,
    );
    expect(names).toEqual(["Slow Morning Pour-Over Set"]);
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

  it("sorts by price and by name", () => {
    const asc = filterProducts(products, { ...DEFAULT_FILTERS, sort: "price-asc" });
    expect(asc.map((p) => p.price)).toEqual(
      [...asc.map((p) => p.price)].sort((a, b) => a - b),
    );
    const desc = filterProducts(products, { ...DEFAULT_FILTERS, sort: "price-desc" });
    expect(desc[0].price).toBe(Math.max(...products.map((p) => p.price)));
    const byName = filterProducts(products, { ...DEFAULT_FILTERS, sort: "name" });
    expect(byName.map((p) => p.name)).toEqual(
      [...products.map((p) => p.name)].sort((a, b) => a.localeCompare(b)),
    );
  });

  it("puts featured products first by default", () => {
    const result = filterProducts(products, DEFAULT_FILTERS);
    const featuredCount = products.filter((p) => p.featured).length;
    expect(result.slice(0, featuredCount).every((p) => p.featured)).toBe(true);
  });

  it("does not mutate the input array", () => {
    const copy = [...products];
    filterProducts(products, { ...DEFAULT_FILTERS, sort: "price-desc" });
    expect(products).toEqual(copy);
  });
});

describe("searchProducts", () => {
  it("returns nothing for an empty query", () => {
    expect(searchProducts(products, "   ")).toEqual([]);
  });

  it("puts name matches first and caps the list", () => {
    const results = searchProducts(products, "lamp");
    expect(results[0].name).toBe("Halden Table Lamp");
    expect(searchProducts(products, "a", 3)).toHaveLength(3);
  });

  it("matches every word, across name, summary and tags", () => {
    expect(searchProducts(products, "linen throw").map((p) => p.slug)).toEqual([
      "washed-linen-throw",
    ]);
    expect(searchProducts(products, "zzz")).toEqual([]);
  });
});
