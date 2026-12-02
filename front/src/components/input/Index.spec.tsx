import { render, screen } from "@testing-library/react";
import { Input } from "./Index";

describe("Input", () => {
  it("links the label with the input", () => {
    render(<Input label="Nombre" name="firstName" />);

    const input = screen.getByLabelText("Nombre");
    expect(input).toHaveAttribute("name", "firstName");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("keeps the id it receives", () => {
    render(<Input label="Ciudad" id="city" />);

    expect(screen.getByLabelText("Ciudad")).toHaveAttribute("id", "city");
  });

  it("shows the error and describes the input with it", () => {
    render(<Input label="Tarjeta" id="number" error="No es válida" />);

    const input = screen.getByLabelText("Tarjeta");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("No es válida");
    expect(screen.getByRole("alert")).toHaveAttribute("id", "number-error");
  });
});
