import { PRODUCT_UUID, TRANSACTION_UUID } from "../test/fixtures";
import {
  checkoutSlice,
  closeCheckout,
  finishPayment,
  openCheckout,
  startPayment,
} from "./checkoutSlice";

describe("checkoutSlice", () => {
  const reducer = checkoutSlice.reducer;
  const restored = {
    productUuid: PRODUCT_UUID,
    transactionUuid: null,
    isRestored: true,
  };

  it("opens the checkout of a product", () => {
    const state = reducer(restored, openCheckout("product-2"));

    expect(state).toEqual({
      productUuid: "product-2",
      transactionUuid: null,
      isRestored: false,
    });
  });

  it("closes the checkout", () => {
    const state = reducer(restored, closeCheckout());

    expect(state.productUuid).toBeNull();
    expect(state.isRestored).toBe(false);
  });

  it("tracks the payment until it finishes", () => {
    const paying = reducer(restored, startPayment(TRANSACTION_UUID));
    const finished = reducer(paying, finishPayment());

    expect(paying.transactionUuid).toBe(TRANSACTION_UUID);
    expect(finished.transactionUuid).toBeNull();
  });
});
