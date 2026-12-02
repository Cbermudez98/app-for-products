import { screen } from "@testing-library/react";
import { customer } from "../../test/fixtures";
import { createTestStore, renderWithProviders } from "../../test/render";
import { CustomerFields } from "./Index";

describe("CustomerFields", () => {
  it("starts empty for a new customer", () => {
    renderWithProviders(<CustomerFields />);

    expect(screen.getByLabelText("Nombre")).toHaveValue("");
    expect(screen.getByLabelText("Departamento")).toHaveValue("");
    expect(screen.getByLabelText("Teléfono")).toBeRequired();
  });

  it("fills the fields with the saved customer", () => {
    const store = createTestStore({ customer });

    renderWithProviders(<CustomerFields />, { store });

    expect(screen.getByLabelText("Nombre")).toHaveValue("Ana");
    expect(screen.getByLabelText("Apellido")).toHaveValue("Prueba");
    expect(screen.getByLabelText("Correo electrónico")).toHaveValue(
      "test@example.com",
    );
    expect(screen.getByLabelText("Teléfono")).toHaveValue("3000000000");
    expect(screen.getByLabelText("Dirección")).toHaveValue("Calle 1 # 2-3");
    expect(screen.getByLabelText("Departamento")).toHaveValue("Antioquia");
    expect(screen.getByLabelText("Ciudad")).toHaveValue("Medellín");
  });
});
