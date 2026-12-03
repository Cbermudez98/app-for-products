const DEFAULT_LOCALE = "es-CO";
const TIME_ZONE = "America/Bogota";

const DATE_TIME: Intl.DateTimeFormatOptions = {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: TIME_ZONE,
};

const DATE: Intl.DateTimeFormatOptions = {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: TIME_ZONE,
};

const formatters = new Map<string, Intl.DateTimeFormat>();

const formatterFor = (locale: string, kind: "dateTime" | "date") => {
  const key = `${locale}:${kind}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(
      locale,
      kind === "dateTime" ? DATE_TIME : DATE,
    );
    formatters.set(key, formatter);
  }
  return formatter;
};

export const formatDateTime = (date: string, locale = DEFAULT_LOCALE) =>
  formatterFor(locale, "dateTime").format(new Date(date));

export const formatDate = (date: string, locale = DEFAULT_LOCALE) =>
  formatterFor(locale, "date").format(new Date(date));
