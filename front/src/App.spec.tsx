import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { useGetProductsQuery } from "./redux/apiSlice";
import { product } from "./test/fixtures";
import { renderWithProviders } from "./test/render";

jest.mock("./redux/apiSlice", () => ({
  ...jest.requireActual("./redux/apiSlice"),
  useGetProductsQuery: jest.fn(),
}));

describe("App", () => {
  let refetch: jest.Mock;

  const answer = (result: object) =>
    jest.mocked(useGetProductsQuery).mockReturnValue({
      refetch,
      ...result,
    } as unknown as ReturnType<typeof useGetProductsQuery>);

  beforeEach(() => {
    refetch = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("waits for the products", () => {
    answer({ isLoading: true });

    renderWithProviders(<App />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando los productos...",
    );
  });

  it("lets the customer retry when the products fail", async () => {
    answer({ error: { status: 500 } });
    renderWithProviders(<App />);

    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "No pudimos cargar los productos",
    );
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("says when there are no products", () => {
    answer({ data: [] });

    renderWithProviders(<App />);

    expect(screen.getByRole("status")).toHaveTextContent("No hay productos");
  });

  it("lists the products", () => {
    answer({ data: [product, { ...product, uuid: "2", name: "Parlante" }] });

    renderWithProviders(<App />);

    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(
      screen.getByRole("heading", { name: "Parlante" }),
    ).toBeInTheDocument();
  });
});
