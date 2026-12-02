import { act } from "@testing-library/react";
import { useGetTransactionQuery } from "../../redux/apiSlice";
import { transaction, TRANSACTION_UUID } from "../../test/fixtures";
import {
  createTestStore,
  renderWithProviders,
  type TestStore,
} from "../../test/render";
import { PaymentTracker } from "./Index";

jest.mock("../../redux/apiSlice", () => ({
  ...jest.requireActual("../../redux/apiSlice"),
  useGetTransactionQuery: jest.fn(),
}));

describe("PaymentTracker", () => {
  let store: TestStore;

  const answer = (result: object) =>
    jest
      .mocked(useGetTransactionQuery)
      .mockReturnValue(result as ReturnType<typeof useGetTransactionQuery>);

  const trackPayment = () => {
    store = createTestStore({
      history: [TRANSACTION_UUID],
      customer: {
        firstName: "Ana",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        department: "",
        city: "",
      },
      checkout: {
        productUuid: null,
        transactionUuid: TRANSACTION_UUID,
        isRestored: false,
      },
    });
    return renderWithProviders(<PaymentTracker />, { store });
  };

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it("does nothing without a payment in progress", () => {
    store = createTestStore();

    renderWithProviders(<PaymentTracker />, { store });

    expect(useGetTransactionQuery).not.toHaveBeenCalled();
  });

  it("polls the payment while it is pending", () => {
    answer({ data: transaction });

    trackPayment();

    expect(useGetTransactionQuery).toHaveBeenCalledWith(TRANSACTION_UUID, {
      pollingInterval: 3000,
      skipPollingIfUnfocused: false,
    });
    expect(store.getState().checkout.transactionUuid).toBe(TRANSACTION_UUID);
  });

  it("announces an approved payment and forgets the customer", () => {
    answer({ data: { ...transaction, status: "APPROVED" } });

    trackPayment();

    expect(store.getState().checkout.transactionUuid).toBeNull();
    expect(store.getState().customer.firstName).toBe("");
    expect(store.getState().toast.current).toMatchObject({
      message: "Pago aprobado",
      variant: "success",
      link: { label: "Ver detalle", to: `/transactions/${TRANSACTION_UUID}` },
    });
  });

  it("announces a declined payment and keeps the customer", () => {
    answer({ data: { ...transaction, status: "DECLINED" } });

    trackPayment();

    expect(store.getState().customer.firstName).toBe("Ana");
    expect(store.getState().toast.current).toMatchObject({
      message: "Pago rechazado",
      variant: "error",
    });
  });

  it("gives up on a payment that never got registered", () => {
    answer({ data: undefined, error: { status: 404 } });
    trackPayment();
    expect(store.getState().checkout.transactionUuid).toBe(TRANSACTION_UUID);

    act(() => {
      jest.advanceTimersByTime(15000);
    });

    expect(store.getState().checkout.transactionUuid).toBeNull();
    expect(store.getState().history).toEqual([]);
    expect(store.getState().toast.current).toMatchObject({
      message: "El pago no se procesó. No se hizo ningún cobro.",
      variant: "error",
    });
  });
});
