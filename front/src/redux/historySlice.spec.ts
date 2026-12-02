import { MAX_HISTORY } from "../utils/storage/history";
import {
  addTransaction,
  historySlice,
  removeTransaction,
} from "./historySlice";

describe("historySlice", () => {
  const reducer = historySlice.reducer;

  afterEach(() => {
    localStorage.clear();
  });

  it("starts with the purchases saved in the device", () => {
    const uuid = "bd0ce874-8d79-4fdd-867d-a56e8fc40c45";
    localStorage.setItem("transaction-history", JSON.stringify([uuid]));

    expect(reducer(undefined, { type: "init" })).toEqual([uuid]);
  });

  it("puts the newest purchase first without repeating it", () => {
    const state = reducer(["a", "b"], addTransaction("b"));

    expect(state).toEqual(["b", "a"]);
  });

  it("keeps only the latest purchases", () => {
    const full = Array.from({ length: MAX_HISTORY }, (_, index) => `${index}`);

    const state = reducer(full, addTransaction("new"));

    expect(state).toHaveLength(MAX_HISTORY);
    expect(state[0]).toBe("new");
  });

  it("removes a purchase", () => {
    expect(reducer(["a", "b"], removeTransaction("a"))).toEqual(["b"]);
  });
});
