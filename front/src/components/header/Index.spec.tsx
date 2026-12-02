import { screen } from "@testing-library/react";
import { TRANSACTION_UUID } from "../../test/fixtures";
import { createTestStore, renderWithProviders } from "../../test/render";
import { Header } from "./Index";

describe("Header", () => {
  it("links to the store and to the purchases", () => {
    renderWithProviders(<Header />, {
      store: createTestStore({ history: [] }),
      route: "/transactions",
    });

    expect(screen.getByRole("link", { name: "Tienda" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "Mis compras" })).toHaveClass(
      "header__link--active",
    );
    expect(screen.getByRole("link", { name: "Inicio" })).not.toHaveClass(
      "header__link--active",
    );
    expect(
      screen.queryByRole("link", { name: "Pago en proceso" }),
    ).not.toBeInTheDocument();
  });

  it("counts the purchases", () => {
    renderWithProviders(<Header />, {
      store: createTestStore({ history: [TRANSACTION_UUID, "other"] }),
    });

    expect(screen.getByLabelText("2")).toHaveTextContent("2");
  });

  it("links to the payment in progress", () => {
    renderWithProviders(<Header />, {
      store: createTestStore({
        history: [],
        checkout: {
          productUuid: null,
          transactionUuid: TRANSACTION_UUID,
          isRestored: false,
        },
      }),
    });

    expect(
      screen.getByRole("link", { name: "Pago en proceso" }),
    ).toHaveAttribute("href", `/transactions/${TRANSACTION_UUID}`);
  });
});
