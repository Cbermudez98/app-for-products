import { TRANSACTION_UUID } from "../../test/fixtures";
import { loadHistory, MAX_HISTORY, saveHistory } from "./history";

describe("history", () => {
  afterEach(() => {
    localStorage.clear();
    jest.restoreAllMocks();
  });

  it("starts empty", () => {
    expect(loadHistory()).toEqual([]);
  });

  it("loads the saved purchases", () => {
    saveHistory([TRANSACTION_UUID]);

    expect(loadHistory()).toEqual([TRANSACTION_UUID]);
  });

  it("ignores values that are not transaction ids", () => {
    localStorage.setItem(
      "transaction-history",
      JSON.stringify([TRANSACTION_UUID, "abc", 42]),
    );

    expect(loadHistory()).toEqual([TRANSACTION_UUID]);
  });

  it("keeps only the latest purchases", () => {
    const uuids = Array.from(
      { length: MAX_HISTORY + 5 },
      (_, index) =>
        `bd0ce874-8d79-4fdd-867d-${String(index).padStart(12, "0")}`,
    );
    saveHistory(uuids);

    expect(loadHistory()).toHaveLength(MAX_HISTORY);
  });

  it("ignores a saved value that is not a list", () => {
    localStorage.setItem("transaction-history", '{"uuid":"x"}');

    expect(loadHistory()).toEqual([]);
  });

  it("ignores a corrupted value", () => {
    localStorage.setItem("transaction-history", "{");

    expect(loadHistory()).toEqual([]);
  });

  it("reports when the storage is full", () => {
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });

    expect(saveHistory([TRANSACTION_UUID])).toBe(false);
  });
});
