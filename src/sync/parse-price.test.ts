import { describe, expect, it } from "vitest";
import { parseDiscountPercent, parseSkuPrice, parseTurkishLiraAmount } from "./parse";

describe("parseTurkishLiraAmount", () => {
  it("parses Turkish-formatted lira amounts", () => {
    expect(parseTurkishLiraAmount("2.999,00 TL")).toBe(2999);
    expect(parseTurkishLiraAmount("579,99 TL")).toBe(579.99);
    expect(parseTurkishLiraAmount("Ücretsiz")).toBe(0);
  });
});

describe("parseDiscountPercent", () => {
  it("extracts discount percentage from store text", () => {
    expect(parseDiscountPercent("-%80")).toBe(80);
    expect(parseDiscountPercent(null)).toBeNull();
  });
});

describe("parseSkuPrice", () => {
  it("returns discounted price details", () => {
    expect(
      parseSkuPrice({
        basePrice: "2.899,99 TL",
        discountText: "-%80",
        discountedPrice: "579,99 TL",
        isFree: false,
      }),
    ).toEqual({
      price: 579.99,
      originalPrice: 2899.99,
      discountPercent: 80,
    });
  });

  it("returns null discount when not on sale", () => {
    expect(
      parseSkuPrice({
        basePrice: "2.999,00 TL",
        discountText: null,
        discountedPrice: "2.999,00 TL",
        isFree: false,
      }),
    ).toEqual({
      price: 2999,
      originalPrice: null,
      discountPercent: null,
    });
  });

  it("handles free games", () => {
    expect(
      parseSkuPrice({
        basePrice: "Ücretsiz",
        discountText: null,
        discountedPrice: "Ücretsiz",
        isFree: true,
      }),
    ).toEqual({
      price: 0,
      originalPrice: null,
      discountPercent: null,
    });
  });
});
