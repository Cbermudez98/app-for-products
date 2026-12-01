const formatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export const formatPrice = (price: number) => formatter.format(price);

export const formatCents = (cents: number) => formatPrice(cents / 100);
