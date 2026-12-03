import { formatDate, formatDateTime } from "./formatDate";

describe("formatDate", () => {
  it("formats a date and time in Colombian time", () => {
    const formatted = formatDateTime("2026-12-02T15:30:00.000Z").replace(
      /\s/g,
      " ",
    );

    expect(formatted).toContain("2026");
    expect(formatted).toContain("10:30");
  });

  it("formats a day with its weekday", () => {
    expect(formatDate("2026-12-04T15:00:00.000Z")).toBe(
      "viernes, 4 de diciembre",
    );
  });

  it("formats dates for an English reader", () => {
    expect(formatDate("2026-12-04T15:00:00.000Z", "en-US")).toBe(
      "Friday, December 4",
    );
    expect(
      formatDateTime("2026-12-02T15:30:00.000Z", "en-US").replace(/\s/g, " "),
    ).toContain("10:30 AM");
  });
});
