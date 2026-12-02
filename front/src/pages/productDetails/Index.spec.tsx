import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useGetProductByIdQuery } from "../../redux/apiSlice";
import { product, PRODUCT_UUID } from "../../test/fixtures";
import { renderWithProviders } from "../../test/render";
import { ProductDetail } from "./Index";

jest.mock("../../redux/apiSlice", () => ({
  ...jest.requireActual("../../redux/apiSlice"),
  useGetProductByIdQuery: jest.fn(),
}));

jest.mock("../../components/productInfo/Index", () => ({
  ProductInfo: ({ product }: { product: { name: string } }) => (
    <h1>{product.name}</h1>
  ),
}));

describe("ProductDetail", () => {
  let refetch: jest.Mock;

  const answer = (result: object) =>
    jest.mocked(useGetProductByIdQuery).mockReturnValue({
      refetch,
      ...result,
    } as unknown as ReturnType<typeof useGetProductByIdQuery>);

  const renderPage = () =>
    renderWithProviders(<ProductDetail />, {
      path: "/products/:uuid",
      route: `/products/${PRODUCT_UUID}`,
    });

  beforeEach(() => {
    refetch = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("asks for the product of the address", () => {
    answer({ isLoading: true });

    renderPage();

    expect(useGetProductByIdQuery).toHaveBeenCalledWith(PRODUCT_UUID, {
      skip: false,
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Cargando el producto...",
    );
  });

  it("lets the customer retry when the product fails", async () => {
    answer({ error: { status: 500 } });
    renderPage();

    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(refetch).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("link", { name: "Volver a los productos" }),
    ).toBeInTheDocument();
  });

  it("says when the product does not exist", () => {
    answer({ data: undefined });

    renderPage();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Producto no encontrado",
    );
  });

  it("shows the product", () => {
    answer({ data: product });

    renderPage();

    expect(
      screen.getByRole("heading", { name: "Audífonos" }),
    ).toBeInTheDocument();
  });
});
