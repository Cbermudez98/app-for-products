import { loadPreferences, savePreferences } from "./preferences";

describe("preferences", () => {
  afterEach(() => {
    localStorage.clear();
    jest.restoreAllMocks();
  });

  it("follows the device when nothing is saved", () => {
    expect(loadPreferences()).toEqual({ theme: null, language: null });
  });

  it("loads the saved theme and language", () => {
    savePreferences({ theme: "dark", language: "en" });

    expect(loadPreferences()).toEqual({ theme: "dark", language: "en" });
  });

  it("ignores values it does not support", () => {
    localStorage.setItem(
      "preferences",
      JSON.stringify({ theme: "sepia", language: "fr" }),
    );

    expect(loadPreferences()).toEqual({ theme: null, language: null });
  });

  it("ignores a corrupted value", () => {
    localStorage.setItem("preferences", "{not json");

    expect(loadPreferences()).toEqual({ theme: null, language: null });
  });

  it("ignores a saved value that is not an object", () => {
    localStorage.setItem("preferences", "null");

    expect(loadPreferences()).toEqual({ theme: null, language: null });
  });

  it("reports when the browser cannot save", () => {
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });

    expect(savePreferences({ theme: "light", language: "es" })).toBe(false);
  });
});
