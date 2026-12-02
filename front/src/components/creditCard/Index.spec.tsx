import { render, screen } from "@testing-library/react";
import { CreditCard } from "./Index";

describe("CreditCard", () => {
  let animate: jest.SpyInstance;

  const card = {
    number: "",
    holder: "",
    expiry: "",
    brand: "generic" as const,
    isLeaving: false,
  };

  beforeEach(() => {
    animate = jest.spyOn(HTMLElement.prototype, "animate");
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("shows placeholders while the card is empty", () => {
    const { container } = render(<CreditCard {...card} />);

    expect(screen.getByText("Tu nombre")).toBeInTheDocument();
    expect(screen.getByText("XXXX XXXX XXXX XXXX")).toBeInTheDocument();
    expect(screen.getByText("MM/AA")).toBeInTheDocument();
    expect(container.firstChild).not.toHaveClass("credit-card--leaving");
  });

  it("shows what the customer types", () => {
    render(
      <CreditCard
        {...card}
        number="4242 4242"
        holder="Ana Prueba"
        expiry="12/29"
        brand="visa"
      />,
    );

    expect(screen.getByText("Ana Prueba")).toBeInTheDocument();
    expect(screen.getByText("4242 4242")).toBeInTheDocument();
    expect(screen.getByText("12/29")).toBeInTheDocument();
    expect(screen.getByText("VISA")).toBeInTheDocument();
  });

  it("turns around when the brand changes", () => {
    const { container, rerender } = render(<CreditCard {...card} />);

    rerender(<CreditCard {...card} brand="mastercard" />);

    expect(animate).toHaveBeenCalledTimes(1);
    expect(
      container.querySelector(".credit-card__face--mastercard"),
    ).toBeInTheDocument();
    expect(container.querySelector(".credit-card__mastercard")).not.toBeNull();
  });

  it("does not move for users who prefer less motion", () => {
    jest
      .spyOn(window, "matchMedia")
      .mockReturnValue({ matches: true } as MediaQueryList);
    const { rerender } = render(<CreditCard {...card} />);

    rerender(<CreditCard {...card} brand="visa" />);

    expect(animate).not.toHaveBeenCalled();
  });

  it("leaves with the payment", () => {
    const { container } = render(<CreditCard {...card} isLeaving />);

    expect(container.firstChild).toHaveClass("credit-card--leaving");
  });
});
