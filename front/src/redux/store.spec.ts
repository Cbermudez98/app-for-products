import { customer, PRODUCT_UUID, TRANSACTION_UUID } from "../test/fixtures";

type StoreModule = typeof import("./store");

describe("store", () => {
  const loadStore = () => {
    let module: StoreModule | undefined;
    jest.isolateModules(() => {
      module = jest.requireActual<StoreModule>("./store");
    });
    return module!.storeProduct;
  };

  const saveProgress = (checkout: object) =>
    localStorage.setItem(
      "checkout-progress",
      JSON.stringify({ customer, checkout, savedAt: Date.now() }),
    );

  const savedProgress = () =>
    JSON.parse(localStorage.getItem("checkout-progress") ?? "null");

  afterEach(() => {
    localStorage.clear();
  });

  it("starts empty when there is nothing saved", () => {
    const store = loadStore();

    expect(store.getState().checkout).toEqual({
      productUuid: null,
      transactionUuid: null,
      isRestored: false,
    });
  });

  it("reopens the checkout that was left open", () => {
    saveProgress({ productUuid: PRODUCT_UUID, transactionUuid: null });

    const store = loadStore();

    expect(store.getState().customer).toEqual(customer);
    expect(store.getState().checkout).toEqual({
      productUuid: PRODUCT_UUID,
      transactionUuid: null,
      isRestored: true,
    });
  });

  it("keeps tracking a payment instead of reopening the checkout", () => {
    saveProgress({
      productUuid: PRODUCT_UUID,
      transactionUuid: TRANSACTION_UUID,
    });

    const store = loadStore();

    expect(store.getState().checkout).toEqual({
      productUuid: null,
      transactionUuid: TRANSACTION_UUID,
      isRestored: false,
    });
  });

  it("saves the progress when the customer or the checkout change", () => {
    const store = loadStore();

    store.dispatch({ type: "checkout/openCheckout", payload: PRODUCT_UUID });

    expect(savedProgress().checkout).toEqual({
      productUuid: PRODUCT_UUID,
      transactionUuid: null,
    });
  });

  it("clears the progress when nothing is left to restore", () => {
    saveProgress({ productUuid: PRODUCT_UUID, transactionUuid: null });
    const store = loadStore();

    store.dispatch({ type: "checkout/closeCheckout" });
    store.dispatch({ type: "customer/clearCustomer" });

    expect(savedProgress()).toBeNull();
  });

  it("saves the theme and the language the customer chooses", () => {
    const store = loadStore();

    store.dispatch({ type: "preferences/setTheme", payload: "dark" });
    store.dispatch({ type: "preferences/setLanguage", payload: "en" });

    expect(JSON.parse(localStorage.getItem("preferences") ?? "null")).toEqual({
      theme: "dark",
      language: "en",
    });
  });

  it("saves the purchase history", () => {
    const store = loadStore();

    store.dispatch({
      type: "history/addTransaction",
      payload: TRANSACTION_UUID,
    });

    expect(
      JSON.parse(localStorage.getItem("transaction-history") ?? "[]"),
    ).toEqual([TRANSACTION_UUID]);
  });
});
