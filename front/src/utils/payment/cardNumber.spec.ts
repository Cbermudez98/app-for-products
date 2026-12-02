import {
  detectBrand,
  formatCardNumber,
  formatExpiry,
  isValidLuhn,
} from "./cardNumber";

describe("cardNumber", () => {
  it("groups the card digits in blocks of four", () => {
    expect(formatCardNumber("4242a4242 42424242")).toBe("4242 4242 4242 4242");
  });

  it("keeps only sixteen digits", () => {
    expect(formatCardNumber("42424242424242429999")).toBe(
      "4242 4242 4242 4242",
    );
  });

  it("returns an empty number when there are no digits", () => {
    expect(formatCardNumber("abc")).toBe("");
  });

  it("adds the slash to the expiry date", () => {
    expect(formatExpiry("1")).toBe("1");
    expect(formatExpiry("12")).toBe("12");
    expect(formatExpiry("1229")).toBe("12/29");
    expect(formatExpiry("12/2999")).toBe("12/29");
  });

  it("detects a visa card", () => {
    expect(detectBrand("4242")).toBe("visa");
  });

  it("detects a mastercard in both ranges", () => {
    expect(detectBrand("5105")).toBe("mastercard");
    expect(detectBrand("2221")).toBe("mastercard");
  });

  it("does not guess other brands", () => {
    expect(detectBrand("3782")).toBe("generic");
  });

  it("accepts a number that passes the luhn check", () => {
    expect(isValidLuhn("4242 4242 4242 4242")).toBe(true);
    expect(isValidLuhn("5555555555554444")).toBe(true);
  });

  it("rejects a number that fails the luhn check", () => {
    expect(isValidLuhn("4242424242424241")).toBe(false);
  });

  it("rejects a number that is too short", () => {
    expect(isValidLuhn("424242")).toBe(false);
  });
});
