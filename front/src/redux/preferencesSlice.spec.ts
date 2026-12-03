import { preferencesSlice, setLanguage, setTheme } from "./preferencesSlice";

describe("preferencesSlice", () => {
  const initial = { theme: null, language: null };

  it("chooses a theme", () => {
    expect(preferencesSlice.reducer(initial, setTheme("dark"))).toEqual({
      theme: "dark",
      language: null,
    });
  });

  it("chooses a language", () => {
    expect(preferencesSlice.reducer(initial, setLanguage("en"))).toEqual({
      theme: null,
      language: "en",
    });
  });
});
