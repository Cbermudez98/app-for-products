import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { product } from "../../test/fixtures";
import { renderWithProviders } from "../../test/render";
import { Card } from "./Index";

describe("Card", () => {
  it("shows the product with its price and availability", () => {
    renderWithProviders(<Card product={product} />);

    expect(
      screen.getByRole("heading", { name: "Audífonos" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Audífonos" })).toHaveAttribute(
      "src",
      product.image,
    );
    expect(screen.getByText(/2\.899/)).toBeInTheDocument();
    expect(screen.getByText("Disponibles: 4")).toBeInTheDocument();
  });

  it("opens the product when it is clicked", async () => {
    renderWithProviders(<Card product={product} />, { path: "/" });

    await userEvent.click(screen.getByRole("link"));

    expect(screen.getByText("Otra página")).toBeInTheDocument();
  });

  it("loads its image only when it gets close to the screen", () => {
    renderWithProviders(<Card product={product} />);

    expect(screen.getByRole("img")).toHaveAttribute("loading", "lazy");
  });

  it("loads its image right away when it is among the first", () => {
    renderWithProviders(<Card product={product} isPriority />);

    expect(screen.getByRole("img")).toHaveAttribute("loading", "eager");
  });
});
