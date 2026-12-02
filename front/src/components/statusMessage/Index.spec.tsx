import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../test/render";
import { StatusMessage } from "./Index";

describe("StatusMessage", () => {
  it("shows an informative message", () => {
    renderWithProviders(
      <StatusMessage title="No hay productos" message="Vuelve pronto." />,
    );

    expect(screen.getByRole("status")).toHaveTextContent("No hay productos");
    expect(screen.getByText("Vuelve pronto.")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("announces an error and lets the user retry", async () => {
    const onRetry = jest.fn();
    renderWithProviders(
      <StatusMessage
        variant="error"
        title="Falló"
        message="Inténtalo de nuevo."
        onRetry={onRetry}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Falló");
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("disables the retry while it is running", () => {
    renderWithProviders(
      <StatusMessage
        title="Falló"
        message="Inténtalo de nuevo."
        onRetry={jest.fn()}
        isRetrying
      />,
    );

    expect(
      screen.getByRole("button", { name: "Reintentando..." }),
    ).toBeDisabled();
  });

  it("links back to the products by default", () => {
    renderWithProviders(
      <StatusMessage title="Listo" message="Gracias." showBackLink />,
    );

    expect(
      screen.getByRole("link", { name: "Volver a los productos" }),
    ).toHaveAttribute("href", "/");
  });

  it("can link back to another page and show extra content", () => {
    renderWithProviders(
      <StatusMessage
        title="Listo"
        message="Gracias."
        showBackLink
        backTo="/products/1"
        backLabel="Volver al producto"
      >
        <p>Detalle</p>
      </StatusMessage>,
    );

    expect(
      screen.getByRole("link", { name: "Volver al producto" }),
    ).toHaveAttribute("href", "/products/1");
    expect(screen.getByText("Detalle")).toBeInTheDocument();
  });
});
