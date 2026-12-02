import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

export const VALID_CARD = "4242424242424242";

export const fillCustomer = async (user: UserEvent) => {
  await user.type(screen.getByLabelText("Nombre"), "Ana");
  await user.type(screen.getByLabelText("Apellido"), "Prueba");
  await user.type(
    screen.getByLabelText("Correo electrónico"),
    "test@example.com",
  );
  await user.type(screen.getByLabelText("Teléfono"), "3000000000");
  await user.type(screen.getByLabelText("Dirección"), "Calle 1 # 2-3");
  await user.selectOptions(screen.getByLabelText("Departamento"), "Antioquia");
  await user.type(screen.getByLabelText("Ciudad"), "Medellín");
};

export const fillCard = async (
  user: UserEvent,
  { number = VALID_CARD, expiry = "1299" } = {},
) => {
  await user.type(screen.getByLabelText("Nombre en la tarjeta"), "Ana Prueba");
  await user.type(screen.getByLabelText("Número de tarjeta"), number);
  await user.type(screen.getByLabelText("Vencimiento"), expiry);
  await user.type(screen.getByLabelText("CVC"), "123");
  await user.click(screen.getByRole("checkbox", { name: /términos/ }));
  await user.click(screen.getByRole("checkbox", { name: /datos personales/ }));
};
