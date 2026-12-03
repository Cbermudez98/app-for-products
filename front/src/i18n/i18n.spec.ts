import { createI18n, detectLanguage, isLanguage } from "./i18n";
import { en, es } from "./messages";

describe("i18n", () => {
  it("uses the first supported language of the device", () => {
    expect(detectLanguage(["es-CO", "en-US"])).toBe("es");
    expect(detectLanguage(["en-GB", "es"])).toBe("en");
    expect(detectLanguage(["fr-FR", "ES-mx"])).toBe("es");
  });

  it("falls back to English when the device has no supported language", () => {
    expect(detectLanguage(["fr-FR", "pt-BR"])).toBe("en");
    expect(detectLanguage([])).toBe("en");
  });

  it("recognizes the supported languages", () => {
    expect(isLanguage("es")).toBe(true);
    expect(isLanguage("en")).toBe(true);
    expect(isLanguage("fr")).toBe(false);
    expect(isLanguage(undefined)).toBe(false);
  });

  it("translates with the locale of each language", () => {
    expect(createI18n("es")).toMatchObject({ language: "es", locale: "es-CO" });
    expect(createI18n("en")).toMatchObject({ language: "en", locale: "en-US" });
    expect(createI18n("es").t("header.home")).toBe("Inicio");
    expect(createI18n("en").t("header.home")).toBe("Home");
  });

  it("fills in the parameters of a message", () => {
    const { t } = createI18n("en");

    expect(t("product.available", { count: 3 })).toBe("Available: 3");
    expect(t("product.available")).toBe("Available: {count}");
  });

  it("has every message in both languages", () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort());
    expect(Object.values(en).every(Boolean)).toBe(true);
  });
});
