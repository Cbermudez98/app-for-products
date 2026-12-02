import { screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import {
  useCreateTransactionMutation,
  useGetAcceptanceQuery,
  useGetFeesQuery,
  useLazyGetEncryptionKeyQuery,
} from "../../redux/apiSlice";
import { fillCard, fillCustomer } from "../../test/checkout";
import { acceptance, fees, product, PRODUCT_UUID } from "../../test/fixtures";
import {
  createTestStore,
  renderWithProviders,
  type TestStore,
} from "../../test/render";
import { tokenizeCard } from "../../utils/payment/tokenizeCard";
import { CheckoutModal } from "./Index";

jest.mock("../../redux/apiSlice", () => ({
  ...jest.requireActual("../../redux/apiSlice"),
  useGetAcceptanceQuery: jest.fn(),
  useGetFeesQuery: jest.fn(),
  useLazyGetEncryptionKeyQuery: jest.fn(),
  useCreateTransactionMutation: jest.fn(),
}));

jest.mock("../../utils/payment/tokenizeCard", () => ({
  tokenizeCard: jest.fn(),
}));

describe("CheckoutModal", () => {
  const PAYMENT_UUID = "11111111-1111-4111-8111-111111111111";

  let user: UserEvent;
  let store: TestStore;
  let onClose: jest.Mock;
  let refetchAcceptance: jest.Mock;
  let refetchFees: jest.Mock;
  let getEncryptionKey: jest.Mock;
  let createTransaction: jest.Mock;

  const answerQueries = (
    acceptanceResult: object = { data: acceptance },
    feesResult: object = { data: fees },
  ) => {
    jest.mocked(useGetAcceptanceQuery).mockReturnValue({
      refetch: refetchAcceptance,
      ...acceptanceResult,
    } as unknown as ReturnType<typeof useGetAcceptanceQuery>);
    jest.mocked(useGetFeesQuery).mockReturnValue({
      refetch: refetchFees,
      ...feesResult,
    } as unknown as ReturnType<typeof useGetFeesQuery>);
  };

  const renderModal = () =>
    renderWithProviders(<CheckoutModal product={product} onClose={onClose} />, {
      store,
      path: "/products/:uuid",
      route: `/products/${PRODUCT_UUID}`,
    });

  const goToSummary = async () => {
    renderModal();
    await fillCustomer(user);
    await fillCard(user);
    await user.click(screen.getByRole("button", { name: "Continuar" }));
  };

  const pay = () => user.click(screen.getByRole("button", { name: /^Pagar/ }));

  const failPayment = (status: number | string) =>
    createTransaction.mockReturnValue({
      unwrap: () => Promise.reject({ status }),
    });

  beforeEach(() => {
    user = userEvent.setup({ delay: null });
    store = createTestStore({ history: [] });
    onClose = jest.fn();
    refetchAcceptance = jest.fn();
    refetchFees = jest.fn();
    getEncryptionKey = jest.fn().mockReturnValue({
      unwrap: () => Promise.resolve({ publicKey: "PUBLIC KEY" }),
    });
    createTransaction = jest.fn().mockReturnValue({
      unwrap: () => Promise.resolve({}),
    });
    jest
      .mocked(useLazyGetEncryptionKeyQuery)
      .mockReturnValue([getEncryptionKey] as unknown as ReturnType<
        typeof useLazyGetEncryptionKeyQuery
      >);
    jest
      .mocked(useCreateTransactionMutation)
      .mockReturnValue([createTransaction] as unknown as ReturnType<
        typeof useCreateTransactionMutation
      >);
    jest.mocked(tokenizeCard).mockResolvedValue("tok_test_1");
    jest.spyOn(crypto, "randomUUID").mockReturnValue(PAYMENT_UUID);
    answerQueries();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it("waits for the payment data", () => {
    answerQueries({ isLoading: true });

    renderModal();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Preparando el pago...",
    );
  });

  it("retries only what could not be loaded", async () => {
    answerQueries({ data: undefined }, { data: fees });
    renderModal();

    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "No pudimos preparar el pago",
    );
    expect(refetchAcceptance).toHaveBeenCalledTimes(1);
    expect(refetchFees).not.toHaveBeenCalled();
  });

  it("retries the fees when they are missing", async () => {
    answerQueries({ data: acceptance }, { data: undefined, isFetching: true });
    renderModal();

    await user.click(screen.getByRole("button", { name: "Reintentando..." }));

    expect(refetchFees).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Reintentando..." }),
    ).toBeDisabled();
  });

  it("closes with the close button", async () => {
    renderModal();

    await user.click(screen.getAllByRole("button", { name: "Cerrar" })[0]);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows the summary and goes back to the form", async () => {
    await goToSummary();

    expect(
      screen.getByRole("dialog", { name: "Resumen del pago" }),
    ).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: "Cerrar" })[1]);

    expect(
      screen.queryByRole("dialog", { name: "Resumen del pago" }),
    ).not.toBeInTheDocument();
  });

  it("pays and goes to the result", async () => {
    await goToSummary();

    await pay();

    expect(tokenizeCard).toHaveBeenCalledWith(
      expect.objectContaining({ number: "4242424242424242" }),
      "PUBLIC KEY",
    );
    expect(createTransaction).toHaveBeenCalledWith({
      uuid: PAYMENT_UUID,
      productUuid: PRODUCT_UUID,
      cardToken: "tok_test_1",
      termsToken: "terms-token",
      personalDataToken: "data-token",
      customer: {
        firstName: "Ana",
        lastName: "Prueba",
        email: "test@example.com",
        phone: "3000000000",
      },
      delivery: {
        address: "Calle 1 # 2-3",
        department: "Antioquia",
        city: "Medellín",
      },
    });
    expect(store.getState().checkout.transactionUuid).toBe(PAYMENT_UUID);
    expect(store.getState().history).toEqual([PAYMENT_UUID]);
    expect(await screen.findByText("Otra página")).toBeInTheDocument();
    expect(store.getState().toast.current).toBeNull();
  });

  it("charges nothing when the card cannot be tokenized", async () => {
    jest.mocked(tokenizeCard).mockRejectedValue(new Error("rejected"));
    await goToSummary();

    await pay();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "No pudimos validar la tarjeta. No se hizo ningún cobro.",
    );
    expect(createTransaction).not.toHaveBeenCalled();
    expect(store.getState().toast.current).toBeNull();
  });

  it("tells the customer when the product ran out", async () => {
    failPayment(409);
    await goToSummary();

    await pay();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "El producto se agotó. No se hizo ningún cobro.",
    );
    expect(store.getState().checkout.transactionUuid).toBeNull();
    expect(store.getState().history).toEqual([]);
  });

  it("asks to check the data when the request is rejected", async () => {
    failPayment(422);
    await goToSummary();

    await pay();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Revisa tus datos. No se hizo ningún cobro.",
    );
  });

  it("keeps tracking the payment when the result is unknown", async () => {
    failPayment("FETCH_ERROR");
    await goToSummary();

    await pay();

    await waitFor(() =>
      expect(screen.getByText("Otra página")).toBeInTheDocument(),
    );
    expect(store.getState().history).toEqual([PAYMENT_UUID]);
  });
});
