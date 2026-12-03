import { formatCents, formatPrice } from "./formatPrice";

describe("formatPrice", () => {
  it("formats pesos without decimals", () => {
    expect(formatPrice(289900).replace(/\s/g, " ")).toBe("$ 289.900");
  });

  it("formats an amount in cents as pesos", () => {
    expect(formatCents(28990000).replace(/\s/g, " ")).toBe("$ 289.900");
  });

  it("formats pesos for an English reader", () => {
    expect(formatCents(28990000, "en-US").replace(/\s/g, " ")).toBe(
      "COP 289,900",
    );
  });
});
