import { customer } from "../test/fixtures";
import { clearCustomer, customerSlice, setCustomer } from "./customerSlice";

describe("customerSlice", () => {
  const reducer = customerSlice.reducer;

  it("saves the customer", () => {
    expect(reducer(undefined, setCustomer(customer))).toEqual(customer);
  });

  it("clears the customer", () => {
    const state = reducer(customer, clearCustomer());

    expect(Object.values(state).every((value) => value === "")).toBe(true);
  });
});
