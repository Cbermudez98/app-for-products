import { screen } from "@testing-library/react";
import { Suspense } from "react";
import { renderWithProviders } from "../test/render";
import { ProductDetail, TransactionResult, Transactions } from "./lazy";

jest.mock("./productDetails/Index", () => ({
  ProductDetail: () => <p>Detalle del producto</p>,
}));

jest.mock("./transactions/Index", () => ({
  Transactions: () => <p>Mis compras</p>,
}));

jest.mock("./transactionResult/Index", () => ({
  TransactionResult: () => <p>Resultado del pago</p>,
}));

describe("lazy pages", () => {
  const renderLazy = (page: React.ReactNode) =>
    renderWithProviders(
      <Suspense fallback={<p>Cargando...</p>}>{page}</Suspense>,
    );

  it("loads the product detail when it is opened", async () => {
    renderLazy(<ProductDetail />);

    expect(await screen.findByText("Detalle del producto")).toBeInTheDocument();
  });

  it("loads the purchases when they are opened", async () => {
    renderLazy(<Transactions />);

    expect(await screen.findByText("Mis compras")).toBeInTheDocument();
  });

  it("loads the payment result when it is opened", async () => {
    renderLazy(<TransactionResult />);

    expect(await screen.findByText("Resultado del pago")).toBeInTheDocument();
  });
});
