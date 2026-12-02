import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Modal } from "./Index";

describe("Modal", () => {
  let onClose: jest.Mock;

  const pressEscape = () => {
    const dialog = screen.getByRole("dialog");
    const cancel = new Event("cancel", { cancelable: true });
    fireEvent(dialog, cancel);
    return cancel;
  };

  beforeEach(() => {
    onClose = jest.fn();
  });

  it("opens as a modal dialog with its title", () => {
    render(
      <Modal title="Audífonos" onClose={onClose}>
        <p>Contenido</p>
      </Modal>,
    );

    const dialog = screen.getByRole("dialog", { name: "Audífonos" });
    expect(dialog).toHaveAttribute("open");
    expect(dialog).toHaveClass("modal--modal");
    expect(screen.getByText("Contenido")).toBeInTheDocument();
  });

  it("can be shown as a backdrop", () => {
    render(
      <Modal title="Resumen" variant="backdrop" onClose={onClose}>
        <p />
      </Modal>,
    );

    expect(screen.getByRole("dialog")).toHaveClass("modal--backdrop");
  });

  it("closes with the close button", async () => {
    render(
      <Modal title="Audífonos" onClose={onClose}>
        <p />
      </Modal>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("lets the parent decide when escape is pressed", () => {
    render(
      <Modal title="Audífonos" onClose={onClose}>
        <p />
      </Modal>,
    );

    const cancel = pressEscape();

    expect(cancel.defaultPrevented).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("cannot be closed while it is locked", () => {
    render(
      <Modal title="Audífonos" onClose={onClose} isLocked>
        <p />
      </Modal>,
    );

    pressEscape();

    expect(screen.getByRole("button", { name: "Cerrar" })).toBeDisabled();
    expect(onClose).not.toHaveBeenCalled();
  });
});
