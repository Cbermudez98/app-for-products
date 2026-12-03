import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useGetTransactionQuery } from "../../redux/apiSlice";
import {
  PRODUCT_UUID,
  transaction,
  TRANSACTION_UUID,
} from "../../test/fixtures";
import {
  createTestStore,
  renderWithProviders,
  type TestStore,
} from "../../test/render";
import { TransactionResult } from "./Index";

jest.mock("../../redux/apiSlice", () => ({
  ...jest.requireActual("../../redux/apiSlice"),
  useGetTransactionQuery: jest.fn(),
}));

jest.mock("../../components/purchaseDetails/Index", () => ({
  PurchaseDetails: ({ uuid }: { uuid: string }) => <p>Detalle de {uuid}</p>,
}));

describe("TransactionResult", () => {
  let store: TestStore;
  let refetch: jest.Mock;

  const answer = (result: object) =>
    jest.mocked(useGetTransactionQuery).mockReturnValue({
      refetch,
      ...result,
    } as unknown as ReturnType<typeof useGetTransactionQuery>);

  const renderPage = () =>
    renderWithProviders(<TransactionResult />, {
      store,
      path: "/transactions/:uuid",
      route: `/transactions/${TRANSACTION_UUID}`,
    });

  const wait = (ms: number) =>
    act(() => {
      jest.advanceTimersByTime(ms);
    });

  beforeEach(() => {
    jest.useFakeTimers();
    store = createTestStore({ history: [TRANSACTION_UUID] });
    refetch = jest.fn();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it("waits for the payment", () => {
    answer({ isLoading: true });

    renderPage();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Consultando el pago...",
    );
    expect(useGetTransactionQuery).toHaveBeenCalledWith(TRANSACTION_UUID, {
      skip: false,
      pollingInterval: 3000,
      refetchOnMountOrArgChange: true,
    });
  });

  it("keeps confirming a pending payment", () => {
    answer({ data: transaction });

    renderPage();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Estamos confirmando tu pago...",
    );
    expect(
      screen.getByRole("link", { name: "Seguir comprando" }),
    ).toBeInTheDocument();
  });

  it("explains when the gateway takes too long", () => {
    answer({ data: transaction });
    renderPage();

    wait(60000);
    expect(
      screen.queryByText("Tu pago sigue en proceso"),
    ).not.toBeInTheDocument();

    wait(30000);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Tu pago sigue en proceso",
    );
    expect(
      screen.getByRole("link", { name: "Volver al producto" }),
    ).toHaveAttribute("href", `/products/${PRODUCT_UUID}`);
  });

  it("keeps confirming while the payment is not registered yet", () => {
    answer({ error: { status: 404 } });

    renderPage();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Estamos confirmando tu pago...",
    );
  });

  it("gives up on a payment that never got registered", () => {
    answer({ error: { status: 404 } });
    renderPage();

    wait(15000);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "El pago no se procesó",
    );
    expect(store.getState().history).toEqual([]);
  });

  it("lets the customer retry when the payment cannot be read", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answer({ error: { status: 500 } });
    renderPage();

    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "No pudimos consultar el pago",
    );
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("shows the result with the purchase details", () => {
    answer({
      data: { ...transaction, status: "APPROVED", deliveryStatus: "ASSIGNED" },
    });

    renderPage();

    expect(screen.getByRole("status")).toHaveTextContent("¡Pago aprobado!");
    expect(screen.getByRole("status")).toHaveTextContent(TRANSACTION_UUID);
    expect(screen.getByRole("status")).not.toHaveTextContent(
      "volverás al producto",
    );
    expect(
      screen.getByText(`Detalle de ${TRANSACTION_UUID}`),
    ).toBeInTheDocument();

    wait(8000);

    expect(screen.getByRole("status")).toHaveTextContent("¡Pago aprobado!");
  });

  it("returns to the product after the current payment ends", () => {
    store = createTestStore({
      checkout: {
        productUuid: null,
        transactionUuid: TRANSACTION_UUID,
        isRestored: false,
      },
    });
    answer({ data: { ...transaction, status: "DECLINED" } });
    renderPage();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "En unos segundos volverás al producto.",
    );

    wait(8000);

    expect(screen.getByText("Otra página")).toBeInTheDocument();
  });
});
