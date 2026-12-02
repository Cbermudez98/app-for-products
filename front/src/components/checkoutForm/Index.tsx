import { useRef, useState, type FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { ICustomer } from "../../interfaces/customer.interface";
import type { IAcceptance, ICard } from "../../interfaces/payment.interface";
import type { RootState } from "../../redux/store";
import { setCustomer } from "../../redux/customerSlice";
import {
  detectBrand,
  formatCardNumber,
  formatExpiry,
  isValidLuhn,
} from "../../utils/payment/cardNumber";
import { Button } from "../button/Index";
import { Checkbox } from "../checkbox/Index";
import { CreditCard } from "../creditCard/Index";
import { CustomerFields } from "../customerFields/Index";
import { FormRow, FormSection } from "../formSection/Index";
import { Input } from "../input/Index";
import "./checkoutForm.css";

interface ICheckoutFormProps {
  acceptance: IAcceptance;
  isLeaving: boolean;
  onContinue: (customer: ICustomer, card: ICard) => void;
}

const readCustomer = (form: FormData): ICustomer => {
  const field = (name: keyof ICustomer) => String(form.get(name) ?? "").trim();
  return {
    firstName: field("firstName"),
    lastName: field("lastName"),
    email: field("email"),
    phone: field("phone"),
    address: field("address"),
    department: field("department"),
    city: field("city"),
  };
};

const isExpired = (month: string, year: string) =>
  new Date(2000 + Number(year), Number(month)) <= new Date();

export const CheckoutForm = ({
  acceptance,
  isLeaving,
  onContinue,
}: ICheckoutFormProps) => {
  const dispatch = useDispatch();
  const isRestored = useSelector(
    (state: RootState) => state.checkout.isRestored,
  );
  const [error, setError] = useState("");
  const [number, setNumber] = useState("");
  const [holder, setHolder] = useState("");
  const [expiry, setExpiry] = useState("");
  const cardFieldsRef = useRef<HTMLFieldSetElement>(null);

  const digits = number.replace(/\s/g, "");
  const isLuhnError = digits.length === 16 && !isValidLuhn(digits);

  const showCardError = (message: string) => {
    setError(message);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cardFieldsRef.current?.animate(
      [0, -10, 10, -10, 10, 0].map((x) => ({
        transform: `translateX(${x}px)`,
      })),
      { duration: 400, easing: "ease-in-out" },
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const customer = readCustomer(form);
    dispatch(setCustomer(customer));

    const [expMonth, expYear] = expiry.split("/");

    if (!isValidLuhn(digits))
      return showCardError("El número de tarjeta no es válido.");
    if (isExpired(expMonth, expYear))
      return showCardError("La tarjeta está vencida.");

    setError("");
    onContinue(customer, {
      number: digits,
      cvc: String(form.get("cvc") ?? "").trim(),
      exp_month: expMonth,
      exp_year: expYear,
      card_holder: holder.trim(),
    });
  };

  return (
    <form
      className="checkout-form"
      onSubmit={handleSubmit}
      onChange={(event) => {
        setError("");
        dispatch(setCustomer(readCustomer(new FormData(event.currentTarget))));
      }}
    >
      {isRestored && (
        <p className="checkout-form__notice" role="status">
          Recuperamos tus datos. Por seguridad, ingresa de nuevo la tarjeta.
        </p>
      )}
      <CustomerFields />
      <FormSection title="Datos de pago" ref={cardFieldsRef}>
        <CreditCard
          number={number}
          holder={holder}
          expiry={expiry}
          brand={detectBrand(number)}
          isLeaving={isLeaving}
        />
        <Input
          label="Nombre en la tarjeta"
          name="holder"
          autoComplete="cc-name"
          value={holder}
          onChange={(event) => setHolder(event.target.value)}
          minLength={5}
          maxLength={60}
          required
        />
        <Input
          label="Número de tarjeta"
          name="number"
          inputMode="numeric"
          autoComplete="cc-number"
          value={number}
          onChange={(event) => setNumber(formatCardNumber(event.target.value))}
          maxLength={19}
          error={isLuhnError ? "El número de tarjeta no es válido." : undefined}
          required
        />
        <FormRow>
          <Input
            label="Vencimiento"
            name="expiry"
            autoComplete="cc-exp"
            placeholder="MM/AA"
            inputMode="numeric"
            value={expiry}
            onChange={(event) => setExpiry(formatExpiry(event.target.value))}
            pattern="(0[1-9]|1[0-2])/[0-9]{2}"
            title="Usa el formato MM/AA"
            maxLength={5}
            required
          />
          <Input
            label="CVC"
            name="cvc"
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            pattern="[0-9]{3,4}"
            title="3 o 4 dígitos"
            maxLength={4}
            required
          />
        </FormRow>
      </FormSection>
      <Checkbox required>
        He leído y acepto los{" "}
        <a href={acceptance.terms.url} target="_blank" rel="noreferrer">
          términos y condiciones
        </a>
      </Checkbox>
      <Checkbox required>
        Autorizo el{" "}
        <a href={acceptance.personalData.url} target="_blank" rel="noreferrer">
          tratamiento de mis datos personales
        </a>
      </Checkbox>
      {error && (
        <p className="checkout-form__error" role="alert">
          {error}
        </p>
      )}
      <Button type="submit">Continuar</Button>
    </form>
  );
};
