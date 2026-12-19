import { describe, expect, it } from "vitest";

import { getProductBySlug } from "./catalogue";
import {
  cardMeta,
  formatCapacity,
  formatCm,
  formatWeight,
  sizeLine,
  stockLine,
} from "./describe";

const bySlug = (slug: string) => {
  const product = getProductBySlug(slug);
  if (!product) throw new Error(slug);
  return product;
};

describe("describe helpers", () => {
  it("formats sizes, weights and capacities", () => {
    expect(formatCm(85)).toBe("8.5 cm");
    expect(formatCm(270)).toBe("27 cm");
    expect(formatWeight(820)).toBe("820 g");
    expect(formatWeight(1100)).toBe("1.1 kg");
    expect(formatCapacity(240)).toBe("240 ml");
    expect(formatCapacity(1200)).toBe("1.2 litres");
    expect(formatCapacity(1000)).toBe("1 litre");
  });

  it("describes plates across and vessels tall", () => {
    expect(sizeLine(bySlug("dinner-plate-27"))).toBe("27 cm across");
    expect(sizeLine(bySlug("tumbler-240"))).toBe("8.5 cm tall");
  });

  it("puts scarcity first on cards", () => {
    expect(cardMeta(bySlug("tumbler-240"))).toBe("8.5 cm tall, 260 g");
    expect(cardMeta(bySlug("serving-bowl-28"))).toBe("Only 3 left");
    expect(cardMeta(bySlug("side-plate-20"))).toMatch(/^Sold out/);
    expect(stockLine(bySlug("bottle-vase-32"))).toBe("Only 2 left from this firing.");
  });
});
