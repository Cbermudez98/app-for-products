import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Index";

describe("Button", () => {
  it("is a plain button by default", () => {
    render(<Button>Pagar</Button>);

    const button = screen.getByRole("button", { name: "Pagar" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("button");
    expect(button).not.toHaveClass("button--full");
  });

  it("can take the full width and extra classes", () => {
    render(
      <Button type="submit" isFullWidth className="extra">
        Continuar
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Continuar" });
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toHaveClass("button", "button--full", "extra");
  });

  it("calls the click handler", async () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Pagar</Button>);

    await userEvent.click(screen.getByRole("button", { name: "Pagar" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
