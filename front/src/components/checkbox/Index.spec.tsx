import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "./Index";

describe("Checkbox", () => {
  it("is checked by clicking its text", async () => {
    render(<Checkbox name="terms">Acepto los términos</Checkbox>);

    await userEvent.click(screen.getByText("Acepto los términos"));

    expect(
      screen.getByRole("checkbox", { name: "Acepto los términos" }),
    ).toBeChecked();
  });
});
