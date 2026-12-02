import { render, screen } from "@testing-library/react";
import { Select } from "./Index";

describe("Select", () => {
  it("lists the options after the placeholder", () => {
    render(
      <Select
        label="Departamento"
        options={["Antioquia", "Caldas"]}
        placeholder="Selecciona"
      />,
    );

    const options = screen.getAllByRole("option");
    expect(screen.getByLabelText("Departamento")).toHaveValue("");
    expect(options.map((option) => option.textContent)).toEqual([
      "Selecciona",
      "Antioquia",
      "Caldas",
    ]);
  });

  it("has no placeholder unless it is given", () => {
    render(<Select label="Cuotas" id="installments" options={[1, 2]} />);

    expect(screen.getAllByRole("option")).toHaveLength(2);
    expect(screen.getByLabelText("Cuotas")).toHaveAttribute(
      "id",
      "installments",
    );
  });

  it("shows the error and describes the select with it", () => {
    render(
      <Select label="Departamento" options={["Antioquia"]} error="Requerido" />,
    );

    const select = screen.getByLabelText("Departamento");
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toHaveAccessibleDescription("Requerido");
  });
});
