import { describe, expect, it } from "vitest";

import { repriceCart } from "./reprice";

const vase = { productId: "prd_tumbler", variantId: "lagoon", quantity: 2 }; // tumbler ₦18,500
const plate = { productId: "prd_dinner_plate", variantId: "ash", quantity: 1 }; // dinner plate ₦32,000

describe("repriceCart", () => {
  it("prices lines from the catalogue in kobo", () => {
    const result = repriceCart([vase, plate], { enforceStock: true });
    expect(result).toEqual({
      ok: true,
      items: [
        {
          productId: "prd_tumbler",
          name: "Tumbler, 240 ml",
          unitPrice: 1_850_000,
          quantity: 2,
          variant: "lagoon",
        },
        {
          productId: "prd_dinner_plate",
          name: "Dinner plate, 27 cm",
          unitPrice: 3_200_000,
          quantity: 1,
          variant: "ash",
        },
      ],
      // ₦69,000 subtotal: under ₦75,000 so ₦3,500 shipping; VAT 7.5% = ₦5,175.
      amounts: { subtotal: 6_900_000, shipping: 350_000, tax: 517_500, total: 7_767_500 },
    });
  });

  it("ignores any price-like fields a client might add", () => {
    const tampered = { ...vase, unitPrice: 1, price: 1, total: 1 } as typeof vase;
    const result = repriceCart([tampered], { enforceStock: true });
    expect(result.ok && result.items[0].unitPrice).toBe(1_850_000);
  });

  it("merges duplicate lines before checking limits", () => {
    const result = repriceCart(
      [
        { ...vase, quantity: 1 },
        { ...vase, quantity: 2 },
      ],
      { enforceStock: true },
    );
    expect(result.ok && result.items).toHaveLength(1);
    expect(result.ok && result.items[0].quantity).toBe(3);
  });

  it.each([
    ["an empty cart", [], "empty_cart"],
    [
      "an unknown product",
      [{ productId: "prd_free_money", variantId: null, quantity: 1 }],
      "unknown_product",
    ],
    ["a missing variant", [{ ...vase, variantId: null }], "invalid_variant"],
    ["a made-up variant", [{ ...vase, variantId: "gold" }], "invalid_variant"],
    [
      "a glaze this piece doesn't come in",
      [{ ...vase, variantId: "laterite" }],
      "invalid_variant",
    ],
    ["a zero quantity", [{ ...vase, quantity: 0 }], "invalid_quantity"],
    ["a fractional quantity", [{ ...vase, quantity: 1.5 }], "invalid_quantity"],
    ["more than 10 of one item", [{ ...vase, quantity: 11 }], "invalid_quantity"],
  ])("rejects %s", (_label, lines, code) => {
    const result = repriceCart(lines, { enforceStock: true });
    expect(result.ok).toBe(false);
    expect(!result.ok && result.error.code).toBe(code);
  });

  it("enforces stock at checkout but not when re-pricing a completed payment", () => {
    const bowls = [{ productId: "prd_serving_bowl", variantId: "ash", quantity: 4 }]; // serving bowl, stock 3
    const atCheckout = repriceCart(bowls, { enforceStock: true });
    expect(!atCheckout.ok && atCheckout.error.code).toBe("out_of_stock");
    expect(!atCheckout.ok && atCheckout.error.message).toMatch(
      /Only 3 of Serving bowl, 28 cm/,
    );

    const soldOut = repriceCart(
      [{ productId: "prd_side_plate", variantId: "ash", quantity: 1 }],
      { enforceStock: true },
    );
    expect(!soldOut.ok && soldOut.error.message).toMatch(/sold out/);

    expect(repriceCart(bowls, { enforceStock: false }).ok).toBe(true);
  });

  it("caps an order at 6 different products", () => {
    const seven = [
      "prd_tumbler:ash",
      "prd_tumbler:lagoon",
      "prd_tumbler:iron",
      "prd_mug:iron",
      "prd_mug:ash",
      "prd_mug:lagoon",
      "prd_carafe:lagoon",
    ].map((key) => {
      const [productId, variantId] = key.split(":");
      return { productId, variantId: variantId || null, quantity: 1 };
    });
    expect(repriceCart(seven.slice(0, 6), { enforceStock: true }).ok).toBe(true);
    const result = repriceCart(seven, { enforceStock: true });
    expect(!result.ok && result.error.code).toBe("too_many_lines");
  });
});
