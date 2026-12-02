import { render, screen } from "@testing-library/react";
import { Loader } from "./Index";

describe("Loader", () => {
  it("shows a default message", () => {
    render(<Loader />);

    expect(screen.getByRole("status")).toHaveTextContent("Cargando...");
  });

  it("shows its message and extra content", () => {
    render(
      <Loader message="Consultando el pago...">
        <a href="/">Seguir comprando</a>
      </Loader>,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Consultando el pago...",
    );
    expect(
      screen.getByRole("link", { name: "Seguir comprando" }),
    ).toBeInTheDocument();
  });
});
