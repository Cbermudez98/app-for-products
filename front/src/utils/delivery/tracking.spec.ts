import { isShipping, isTracked } from "./tracking";

describe("tracking", () => {
  it("tracks only the deliveries on their way", () => {
    expect(isTracked("ASSIGNED")).toBe(true);
    expect(isTracked("DELIVERED")).toBe(true);
    expect(isTracked("PENDING")).toBe(false);
    expect(isTracked("CANCELLED")).toBe(false);
    expect(isTracked("OUT_OF_STOCK")).toBe(false);
    expect(isTracked("FAILED")).toBe(false);
  });

  it("considers a delivery shipping until it arrives", () => {
    expect(isShipping("ASSIGNED")).toBe(true);
    expect(isShipping("IN_TRANSIT")).toBe(true);
    expect(isShipping("DELIVERED")).toBe(false);
    expect(isShipping("CANCELLED")).toBe(false);
  });
});
