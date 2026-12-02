import {
  acceptance,
  customer,
  PRODUCT_UUID,
  TRANSACTION_UUID,
} from "../test/fixtures";
import { createTestStore, type TestStore } from "../test/render";
import { apiSlice } from "./apiSlice";

describe("apiSlice", () => {
  let store: TestStore;
  let fetchSpy: jest.SpyInstance;

  const lastRequest = () => fetchSpy.mock.calls.at(-1)?.[0] as Request;

  beforeEach(() => {
    store = createTestStore();
    fetchSpy = jest
      .spyOn(globalThis, "fetch")
      .mockImplementation(async () => Response.json({}));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("reads the products", async () => {
    await store.dispatch(apiSlice.endpoints.getProducts.initiate());
    expect(lastRequest().url).toBe("http://api.test/products");

    await store.dispatch(
      apiSlice.endpoints.getProductById.initiate(PRODUCT_UUID),
    );
    expect(lastRequest().url).toBe(`http://api.test/products/${PRODUCT_UUID}`);
  });

  it("reads what the payment needs", async () => {
    await store.dispatch(apiSlice.endpoints.getAcceptance.initiate());
    expect(lastRequest().url).toBe("http://api.test/payments/acceptance");

    await store.dispatch(apiSlice.endpoints.getEncryptionKey.initiate());
    expect(lastRequest().url).toBe("http://api.test/payments/encryption-key");

    await store.dispatch(apiSlice.endpoints.getFees.initiate());
    expect(lastRequest().url).toBe("http://api.test/transactions/fees");
  });

  it("creates a transaction", async () => {
    await store.dispatch(
      apiSlice.endpoints.createTransaction.initiate({
        uuid: TRANSACTION_UUID,
        productUuid: PRODUCT_UUID,
        cardToken: "tok",
        termsToken: acceptance.terms.token,
        personalDataToken: acceptance.personalData.token,
        customer,
        delivery: customer,
      }),
    );

    expect(lastRequest().method).toBe("POST");
    expect(lastRequest().url).toBe("http://api.test/transactions");
  });

  it("reads a transaction with its delivery and customer", async () => {
    await store.dispatch(
      apiSlice.endpoints.getTransaction.initiate(TRANSACTION_UUID),
    );
    expect(lastRequest().url).toBe(
      `http://api.test/transactions/${TRANSACTION_UUID}`,
    );

    await store.dispatch(
      apiSlice.endpoints.getTransactionDelivery.initiate(TRANSACTION_UUID),
    );
    expect(lastRequest().url).toBe(
      `http://api.test/transactions/${TRANSACTION_UUID}/delivery`,
    );

    await store.dispatch(
      apiSlice.endpoints.getTransactionCustomer.initiate("a/b"),
    );
    expect(lastRequest().url).toBe(
      "http://api.test/transactions/a%2Fb/customer",
    );
  });
});
