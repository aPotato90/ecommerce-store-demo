import { describe, expect, it } from "vitest";

import { formatPrice, formatShelfPrice } from "./format";

describe("price formatting", () => {
  it("formats kobo as naira with kobo shown", () => {
    expect(formatPrice(1_850_000)).toBe("₦18,500.00");
    expect(formatPrice(277_500)).toBe("₦2,775.00");
  });

  it("drops .00 on shelf prices but never rounds real kobo away", () => {
    expect(formatShelfPrice(5_400_000)).toBe("₦54,000");
    expect(formatShelfPrice(11_800_000)).toBe("₦118,000");
    expect(formatShelfPrice(1_850_050)).toBe("₦18,500.50");
  });
});
