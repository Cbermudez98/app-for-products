import { render, screen } from "@testing-library/react";
import { IconButton } from "./Index";

describe("IconButton", () => {
  it("shows a close icon with an accessible name", () => {
    render(<IconButton label="Cerrar" />);

    const button = screen.getByRole("button", { name: "Cerrar" });
    expect(button).toHaveTextContent("×");
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("icon-button");
  });

  it("can show another icon", () => {
    render(
      <IconButton label="Más" className="extra">
        +
      </IconButton>,
    );

    const button = screen.getByRole("button", { name: "Más" });
    expect(button).toHaveTextContent("+");
    expect(button).toHaveClass("icon-button", "extra");
  });
});
