const DEFAULT_LOCALE = "es-CO";
const formatters = new Map<string, Intl.NumberFormat>();

const formatterFor = (locale: string) => {
  let formatter = formatters.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    });
    formatters.set(locale, formatter);
  }
  return formatter;
};

export const formatPrice = (price: number, locale = DEFAULT_LOCALE) =>
  formatterFor(locale).format(price);

export const formatCents = (cents: number, locale = DEFAULT_LOCALE) =>
  formatPrice(cents / 100, locale);
