import { customer, PRODUCT_UUID } from "../../test/fixtures";
import { clearProgress, loadProgress, saveProgress } from "./progress";

describe("progress", () => {
  const checkout = { productUuid: PRODUCT_UUID, transactionUuid: null };

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date("2026-12-01T15:00:00Z") });
  });

  afterEach(() => {
    localStorage.clear();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it("has nothing to restore at first", () => {
    expect(loadProgress()).toBeNull();
  });

  it("restores the customer and the open checkout", () => {
    saveProgress({ customer, checkout });

    expect(loadProgress()).toEqual({ customer, checkout });
  });

  it("forgets the progress after thirty minutes", () => {
    saveProgress({ customer, checkout });
    jest.advanceTimersByTime(30 * 60 * 1000);

    expect(loadProgress()).toBeNull();
    expect(localStorage.getItem("checkout-progress")).toBeNull();
  });

  it("replaces values that are not text", () => {
    localStorage.setItem(
      "checkout-progress",
      JSON.stringify({
        customer: { ...customer, phone: 3000000000 },
        checkout: { productUuid: 1, transactionUuid: "tx" },
        savedAt: Date.now(),
      }),
    );

    expect(loadProgress()).toEqual({
      customer: { ...customer, phone: "" },
      checkout: { productUuid: null, transactionUuid: "tx" },
    });
  });

  it("discards a corrupted value", () => {
    localStorage.setItem(
      "checkout-progress",
      JSON.stringify({ savedAt: Date.now() }),
    );

    expect(loadProgress()).toBeNull();
    expect(localStorage.getItem("checkout-progress")).toBeNull();
  });

  it("clears the progress", () => {
    saveProgress({ customer, checkout });

    expect(clearProgress()).toBe(true);
    expect(loadProgress()).toBeNull();
  });

  it("reports when the storage cannot be used", () => {
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    jest.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });

    expect(saveProgress({ customer, checkout })).toBe(false);
    expect(clearProgress()).toBe(false);
  });
});
