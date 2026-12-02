export type CardBrand = "visa" | "mastercard" | "generic";

const MASTERCARD =
  /^(5[1-5]|2(?:2(?:2[1-9]|[3-9]\d)|[3-6]\d\d|7(?:[01]\d|20)))/;

const onlyDigits = (value: string) => value.replace(/\D/g, "");

export const formatCardNumber = (value: string) =>
  onlyDigits(value).slice(0, 16).match(/\d{1,4}/g)?.join(" ") ?? "";

export const formatExpiry = (value: string) => {
  const digits = onlyDigits(value).slice(0, 4);
  return digits.length < 3
    ? digits
    : `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

export const detectBrand = (value: string): CardBrand => {
  const digits = onlyDigits(value);
  if (digits.startsWith("4")) return "visa";
  if (MASTERCARD.test(digits)) return "mastercard";
  return "generic";
};

// Algoritmo de Luhn: de derecha a izquierda se duplica un dígito de por medio
export const isValidLuhn = (value: string) => {
  const digits = onlyDigits(value);
  if (digits.length < 13) return false;

  const sum = [...digits].reverse().reduce((total, char, index) => {
    const digit = Number(char) * (index % 2 === 1 ? 2 : 1);
    return total + (digit > 9 ? digit - 9 : digit);
  }, 0);
  return sum % 10 === 0;
};
