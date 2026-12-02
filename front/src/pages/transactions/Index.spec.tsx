import { screen } from "@testing-library/react";
import {
  useGetProductsQuery,
  useGetTransactionQuery,
} from "../../redux/apiSlice";
import { product, transaction, TRANSACTION_UUID } from "../../test/fixtures";
import { createTestStore, renderWithProviders } from "../../test/render";
import { Transactions } from "./Index";

jest.mock("../../redux/apiSlice", () => ({
  ...jest.requireActual("../../redux/apiSlice"),
  useGetTransactionQuery: jest.fn(),
  useGetProductsQuery: jest.fn(),
}));

describe("Transactions", () => {
  const renderPage = (history: string[]) =>
    renderWithProviders(<Transactions />, {
      store: createTestStore({ history }),
    });

  const answer = (result: object, products?: object[]) => {
    jest
      .mocked(useGetTransactionQuery)
      .mockReturnValue(result as ReturnType<typeof useGetTransactionQuery>);
    jest
      .mocked(useGetProductsQuery)
      .mockReturnValue({ data: products } as unknown as ReturnType<
        typeof useGetProductsQuery
      >);
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("says when there are no purchases", () => {
    renderPage([]);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Aún no tienes compras",
    );
  });

  it("lists each purchase with its product, status and total", () => {
    answer({ data: { ...transaction, status: "APPROVED" } }, [product]);

    renderPage([TRANSACTION_UUID]);

    expect(
      screen.getByRole("heading", { name: "Mis compras" }),
    ).toBeInTheDocument();
    expect(useGetTransactionQuery).toHaveBeenCalledWith(TRANSACTION_UUID, {
      refetchOnMountOrArgChange: true,
    });
    const row = screen.getByRole("link", { name: /Audífonos/ });
    expect(row).toHaveAttribute("href", `/transactions/${TRANSACTION_UUID}`);
    expect(row).toHaveTextContent("Aprobada");
    expect(row).toHaveTextContent(/15\.899/);
  });

  it("names the product generically when it is unknown", () => {
    answer({ data: transaction });

    renderPage([TRANSACTION_UUID]);

    expect(screen.getByRole("link", { name: /Producto/ })).toHaveTextContent(
      "En proceso",
    );
  });

  it("shows a placeholder while the purchase loads", () => {
    answer({ isLoading: true });

    renderPage([TRANSACTION_UUID]);

    expect(screen.getByRole("listitem")).toHaveClass(
      "transactions__item--loading",
    );
  });

  it("explains a purchase that never got registered", () => {
    answer({ error: { status: 404 } });

    renderPage([TRANSACTION_UUID]);

    expect(screen.getByRole("listitem")).toHaveTextContent(
      "No llegó a registrarse",
    );
  });

  it("explains a purchase that could not be read", () => {
    answer({ error: { status: "FETCH_ERROR" } });

    renderPage([TRANSACTION_UUID]);

    expect(screen.getByRole("listitem")).toHaveTextContent(
      "No pudimos consultarla",
    );
  });
});
