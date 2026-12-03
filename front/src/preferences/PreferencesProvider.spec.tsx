import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Header } from "../components/header/Index";
import { createTestStore, renderWithProviders } from "../test/render";
import { PreferencesProvider } from "./PreferencesProvider";

type Listener = () => void;

const mockSystemTheme = (isDark: boolean) => {
  const listeners = new Set<Listener>();
  const query = {
    matches: isDark,
    addEventListener: (_: string, listener: Listener) =>
      listeners.add(listener),
    removeEventListener: (_: string, listener: Listener) =>
      listeners.delete(listener),
  };
  const original = window.matchMedia;
  window.matchMedia = (() => query) as unknown as typeof window.matchMedia;
  return {
    change: (dark: boolean) => {
      query.matches = dark;
      listeners.forEach((listener) => listener());
    },
    restore: () => {
      window.matchMedia = original;
    },
  };
};

const mockDeviceLanguages = (languages: string[]) => {
  const spy = jest
    .spyOn(navigator, "languages", "get")
    .mockReturnValue(languages);
  return () => spy.mockRestore();
};

const renderHeader = (
  preferences: {
    theme: "light" | "dark" | null;
    language: "es" | "en" | null;
  } = {
    theme: null,
    language: null,
  },
) =>
  renderWithProviders(
    <PreferencesProvider>
      <Header />
    </PreferencesProvider>,
    { store: createTestStore({ history: [], preferences }) },
  );

describe("PreferencesProvider", () => {
  const root = document.documentElement;

  beforeEach(() => {
    document.head.innerHTML = '<meta name="description" content="" />';
  });

  afterEach(() => {
    delete root.dataset.theme;
    root.lang = "";
  });

  it("follows the language and the theme of the device", () => {
    renderHeader();

    expect(screen.getByRole("link", { name: "Inicio" })).toBeInTheDocument();
    expect(root.lang).toBe("es");
    expect(root.dataset.theme).toBe("light");
    expect(document.title).toBe("Tienda");
  });

  it("switches the language from the selector", async () => {
    const { store } = renderHeader();

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: "Idioma" }),
      "en",
    );

    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Language" })).toHaveValue(
      "en",
    );
    expect(root.lang).toBe("en");
    expect(document.title).toBe("Store");
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
      "content",
      "Buy products and pay with a credit card.",
    );
    expect(store.getState().preferences.language).toBe("en");
  });

  it("switches between the light and the dark theme", async () => {
    const { store } = renderHeader();

    await userEvent.click(
      screen.getByRole("button", { name: "Activar tema oscuro" }),
    );

    expect(root.dataset.theme).toBe("dark");
    expect(store.getState().preferences.theme).toBe("dark");

    await userEvent.click(
      screen.getByRole("button", { name: "Activar tema claro" }),
    );

    expect(root.dataset.theme).toBe("light");
  });

  it("keeps the language and the theme the customer chose", () => {
    const system = mockSystemTheme(true);

    renderHeader({ theme: "light", language: "en" });

    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(root.dataset.theme).toBe("light");
    system.restore();
  });

  it("follows the system theme while the customer has not chosen one", () => {
    const system = mockSystemTheme(true);

    renderHeader();
    expect(root.dataset.theme).toBe("dark");

    act(() => system.change(false));
    expect(root.dataset.theme).toBe("light");
    system.restore();
  });

  it("follows a change of the device language", () => {
    renderHeader();
    const restore = mockDeviceLanguages(["en-US"]);

    act(() => {
      window.dispatchEvent(new Event("languagechange"));
    });

    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    restore();
  });
});
