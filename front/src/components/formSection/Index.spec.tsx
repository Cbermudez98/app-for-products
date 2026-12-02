import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { FormRow, FormSection } from "./Index";

describe("FormSection", () => {
  it("groups its fields under a title", () => {
    const ref = createRef<HTMLFieldSetElement>();

    render(
      <FormSection title="Tus datos" ref={ref}>
        <FormRow>
          <input aria-label="Nombre" />
        </FormRow>
      </FormSection>,
    );

    const group = screen.getByRole("group", { name: "Tus datos" });
    expect(group).toBe(ref.current);
    expect(group).toContainElement(screen.getByLabelText("Nombre"));
  });
});
