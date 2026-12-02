import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fees, product } from "../../test/fixtures";
import { PaymentSummary } from "./Index";

describe("PaymentSummary", () => {
  let onPay: jest.Mock;
  let onClose: jest.Mock;

  const renderSummary = (props: { isPaying?: boolean; error?: string } = {}) =>
    render(
      <PaymentSummary
        product={product}
        fees={fees}
        isPaying={props.isPaying ?? false}
        error={props.error ?? ""}
        onPay={onPay}
        onClose={onClose}
      />,
    );

  beforeEach(() => {
    onPay = jest.fn();
    onClose = jest.fn();
  });

  it("breaks down the total", () => {
    renderSummary();

    expect(
      screen.getByRole("dialog", { name: "Resumen del pago" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/2\.899/)).toBeInTheDocument();
    expect(screen.getByText(/3\.000/)).toBeInTheDocument();
    expect(screen.getByText(/10\.000/)).toBeInTheDocument();
    expect(screen.getAllByText(/15\.899/)).toHaveLength(2);
  });

  it("pays the total", async () => {
    renderSummary();

    await userEvent.click(screen.getByRole("button", { name: /Pagar/ }));

    expect(onPay).toHaveBeenCalledTimes(1);
  });

  it("cannot be paid twice or closed while paying", () => {
    renderSummary({ isPaying: true });

    expect(
      screen.getByRole("button", { name: "Procesando..." }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cerrar" })).toBeDisabled();
  });

  it("shows why the payment failed", () => {
    renderSummary({ error: "El producto se agotó." });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "El producto se agotó.",
    );
  });
});
