const TIME_ZONE = "America/Bogota";

const dateTimeFormatter = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: TIME_ZONE,
});

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: TIME_ZONE,
});

export const formatDateTime = (date: string) =>
  dateTimeFormatter.format(new Date(date));

export const formatDate = (date: string) =>
  dateFormatter.format(new Date(date));
