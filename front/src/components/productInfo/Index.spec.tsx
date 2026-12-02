import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { product, PRODUCT_UUID, TRANSACTION_UUID } from "../../test/fixtures";
import {
  createTestStore,
  renderWithProviders,
  type TestStore,
} from "../../test/render";
import { ProductInfo } from "./Index";

jest.mock("../checkoutModal/Index", () => ({
  CheckoutModal: ({ onClose }: { onClose: () => void }) => (
    <button onClick={onClose}>Cerrar el pago</button>
  ),
}));

describe("ProductInfo", () => {
  let store: TestStore;

  const checkout = (
    productUuid: string | null,
    transactionUuid: string | null,
  ) =>
    createTestStore({
      checkout: { productUuid, transactionUuid, isRestored: false },
    });

  const renderInfo = (shown = product) =>
    renderWithProviders(<ProductInfo product={shown} />, {
      store,
      path: "/products/:uuid",
      route: `/products/${PRODUCT_UUID}`,
    });

  beforeEach(() => {
    store = createTestStore();
  });

  it("shows the product", () => {
    renderInfo();

    expect(
      screen.getByRole("heading", { name: "Audífonos" }),
    ).toBeInTheDocument();
    expect(screen.getByText(product.description)).toBeInTheDocument();
    expect(screen.getByText("Disponibles: 4")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "← Volver a los productos" }),
    ).toHaveAttribute("href", "/");
  });

  it("opens and closes the checkout", async () => {
    renderInfo();

    await userEvent.click(
      screen.getByRole("button", { name: "Pagar con tarjeta de crédito" }),
    );
    expect(store.getState().checkout.productUuid).toBe(PRODUCT_UUID);

    await userEvent.click(
      screen.getByRole("button", { name: "Cerrar el pago" }),
    );
    expect(store.getState().checkout.productUuid).toBeNull();
  });

  it("cannot be bought when it is sold out", () => {
    store = checkout(PRODUCT_UUID, null);

    renderInfo({ ...product, available: 0 });

    expect(screen.getByRole("button", { name: "Agotado" })).toBeDisabled();
    expect(
      screen.queryByRole("button", { name: "Cerrar el pago" }),
    ).not.toBeInTheDocument();
  });

  it("sends the customer to the payment that is still in progress", async () => {
    store = checkout(null, TRANSACTION_UUID);
    renderInfo();

    expect(
      screen.getByText(
        "Espera a que termine tu pago actual antes de hacer otra compra.",
      ),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Ver pago en proceso" }),
    );

    expect(screen.getByText("Otra página")).toBeInTheDocument();
  });
});
