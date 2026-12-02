import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { showToast } from "../../redux/toastSlice";
import {
  createTestStore,
  renderWithProviders,
  type TestStore,
} from "../../test/render";
import { Toast } from "./Index";

describe("Toast", () => {
  let store: TestStore;
  let isOpen: boolean;
  let showPopover: jest.Mock;
  let hidePopover: jest.Mock;

  const show = (toast: Parameters<typeof showToast>[0]) =>
    act(() => {
      store.dispatch(showToast(toast));
    });

  beforeEach(() => {
    jest.useFakeTimers();
    store = createTestStore();
    isOpen = false;
    showPopover = jest.fn(() => {
      isOpen = true;
    });
    hidePopover = jest.fn(() => {
      isOpen = false;
    });
    Object.assign(HTMLElement.prototype, { showPopover, hidePopover });
    const matches = HTMLElement.prototype.matches;
    jest.spyOn(HTMLElement.prototype, "matches").mockImplementation(function (
      this: HTMLElement,
      selector: string,
    ) {
      return selector === ":popover-open"
        ? isOpen
        : matches.call(this, selector);
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    Reflect.deleteProperty(HTMLElement.prototype, "showPopover");
    Reflect.deleteProperty(HTMLElement.prototype, "hidePopover");
  });

  it("stays hidden without a toast", () => {
    renderWithProviders(<Toast />, { store });

    expect(showPopover).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("shows the toast and hides it after a few seconds", () => {
    renderWithProviders(<Toast />, { store });

    show({ message: "Pago aprobado", variant: "success" });

    expect(showPopover).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveClass("toast--success");
    expect(screen.getByText("Pago aprobado")).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(store.getState().toast.current).toBeNull();
    expect(hidePopover).toHaveBeenCalledTimes(1);
  });

  it("restarts when a new toast replaces the current one", () => {
    renderWithProviders(<Toast />, { store });
    show({ message: "Primero", variant: "info" });

    show({ message: "Segundo", variant: "error" });

    expect(hidePopover).toHaveBeenCalledTimes(1);
    expect(showPopover).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Segundo")).toBeInTheDocument();
  });

  it("keeps a persistent toast until it is closed", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderWithProviders(<Toast />, { store });
    show({ message: "Procesando", variant: "info", isPersistent: true });

    act(() => {
      jest.advanceTimersByTime(60000);
    });
    expect(screen.getByText("Procesando")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cerrar aviso" }));

    expect(store.getState().toast.current).toBeNull();
  });

  it("hides the toast when its link is followed", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderWithProviders(<Toast />, { store });
    show({
      message: "Pago aprobado",
      variant: "success",
      link: { label: "Ver detalle", to: "/transactions/1" },
    });

    await user.click(screen.getByRole("link", { name: "Ver detalle" }));

    expect(store.getState().toast.current).toBeNull();
  });

  it("does nothing in browsers without popovers", () => {
    Reflect.deleteProperty(HTMLElement.prototype, "showPopover");
    renderWithProviders(<Toast />, { store });

    show({ message: "Pago aprobado", variant: "success" });

    expect(showPopover).not.toHaveBeenCalled();
    expect(screen.getByText("Pago aprobado")).toBeInTheDocument();
  });
});
