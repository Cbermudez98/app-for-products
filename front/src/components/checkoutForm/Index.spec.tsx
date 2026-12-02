import { screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { fillCard, fillCustomer, VALID_CARD } from "../../test/checkout";
import { acceptance, customer, PRODUCT_UUID } from "../../test/fixtures";
import {
  createTestStore,
  renderWithProviders,
  type TestStore,
} from "../../test/render";
import { CheckoutForm } from "./Index";

describe("CheckoutForm", () => {
  let user: UserEvent;
  let store: TestStore;
  let onContinue: jest.Mock;
  let animate: jest.SpyInstance;

  const renderForm = () =>
    renderWithProviders(
      <CheckoutForm
        acceptance={acceptance}
        isLeaving={false}
        onContinue={onContinue}
      />,
      { store },
    );

  const submit = () =>
    user.click(screen.getByRole("button", { name: "Continuar" }));

  beforeEach(() => {
    user = userEvent.setup({ delay: null });
    store = createTestStore();
    onContinue = jest.fn();
    animate = jest.spyOn(HTMLElement.prototype, "animate");
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("links the contracts the customer accepts", () => {
    renderForm();

    expect(
      screen.getByRole("link", { name: "términos y condiciones" }),
    ).toHaveAttribute("href", acceptance.terms.url);
    expect(
      screen.getByRole("link", { name: "tratamiento de mis datos personales" }),
    ).toHaveAttribute("href", acceptance.personalData.url);
  });

  it("continues with the customer and the card", async () => {
    renderForm();
    await fillCustomer(user);
    await fillCard(user);

    await submit();

    expect(onContinue).toHaveBeenCalledWith(customer, {
      number: VALID_CARD,
      cvc: "123",
      exp_month: "12",
      exp_year: "99",
      card_holder: "Ana Prueba",
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("saves the customer while it is typed", async () => {
    renderForm();

    await user.type(screen.getByLabelText("Nombre"), "Ana");

    expect(store.getState().customer.firstName).toBe("Ana");
  });

  it("formats the card number and shows its brand", async () => {
    renderForm();

    await user.type(screen.getByLabelText("Número de tarjeta"), VALID_CARD);
    await user.type(screen.getByLabelText("Vencimiento"), "1299");

    expect(screen.getByLabelText("Número de tarjeta")).toHaveValue(
      "4242 4242 4242 4242",
    );
    expect(screen.getByLabelText("Vencimiento")).toHaveValue("12/99");
    expect(screen.getByText("VISA")).toBeInTheDocument();
  });

  it("marks a complete number that is not valid", async () => {
    renderForm();

    await user.type(
      screen.getByLabelText("Número de tarjeta"),
      "4242424242424241",
    );

    expect(screen.getByLabelText("Número de tarjeta")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("does not continue with an invalid card", async () => {
    renderForm();
    await fillCustomer(user);
    await fillCard(user, { number: "4242424242424241" });

    await submit();

    expect(onContinue).not.toHaveBeenCalled();
    expect(animate).toHaveBeenCalled();
    expect(
      screen.getAllByText("El número de tarjeta no es válido."),
    ).toHaveLength(2);
  });

  it("does not continue with an expired card", async () => {
    jest
      .spyOn(window, "matchMedia")
      .mockReturnValue({ matches: true } as MediaQueryList);
    renderForm();
    await fillCustomer(user);
    await fillCard(user, { expiry: "0120" });

    await submit();

    expect(onContinue).not.toHaveBeenCalled();
    expect(animate).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "La tarjeta está vencida.",
    );
  });

  it("clears the error when the customer edits the form", async () => {
    renderForm();
    await fillCustomer(user);
    await fillCard(user, { expiry: "0120" });
    await submit();

    await user.type(screen.getByLabelText("Ciudad"), "a");

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("asks for the card again after restoring the progress", () => {
    store = createTestStore({
      customer,
      checkout: {
        productUuid: PRODUCT_UUID,
        transactionUuid: null,
        isRestored: true,
      },
    });

    renderForm();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Por seguridad, ingresa de nuevo la tarjeta.",
    );
    expect(screen.getByLabelText("Nombre")).toHaveValue("Ana");
  });
});
