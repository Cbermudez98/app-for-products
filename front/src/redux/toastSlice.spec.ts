import { hideToast, showToast, toastSlice } from "./toastSlice";

describe("toastSlice", () => {
  const reducer = toastSlice.reducer;

  it("shows a temporary toast with a new id", () => {
    const first = reducer(
      undefined,
      showToast({ message: "Pago aprobado", variant: "success" }),
    );
    const second = reducer(
      first,
      showToast({ message: "Otro", variant: "info", isPersistent: true }),
    );

    expect(first.current).toEqual({
      id: 1,
      message: "Pago aprobado",
      variant: "success",
      isPersistent: false,
    });
    expect(second.current?.id).toBe(2);
    expect(second.current?.isPersistent).toBe(true);
  });

  it("hides the toast with the given id", () => {
    const shown = reducer(
      undefined,
      showToast({ message: "Pago aprobado", variant: "success" }),
    );

    expect(reducer(shown, hideToast(1)).current).toBeNull();
  });

  it("keeps a newer toast when an old one expires", () => {
    const shown = reducer(
      undefined,
      showToast({ message: "Pago aprobado", variant: "success" }),
    );

    expect(reducer(shown, hideToast(99)).current).not.toBeNull();
  });

  it("hides any toast when no id is given", () => {
    const shown = reducer(
      undefined,
      showToast({ message: "Pago aprobado", variant: "success" }),
    );

    expect(reducer(shown, hideToast()).current).toBeNull();
  });
});
