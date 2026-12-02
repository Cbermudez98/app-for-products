import { useState } from "react";
import { useStore } from "react-redux";
import type { RootState } from "../../redux/store";
import { DEPARTMENTS } from "../../utils/constants/departments";

// Evita que se acepten campos con solo espacios
const NOT_BLANK = ".*\\S.*";
const NOT_BLANK_TITLE = "Este campo no puede estar vacío";

export const CustomerFields = () => {
  const store = useStore<RootState>();
  const [customer] = useState(() => store.getState().customer);

  return (
    <fieldset className="checkout-form__section">
      <legend className="checkout-form__legend">Tus datos</legend>
      <div className="checkout-form__row">
        <label className="checkout-form__field">
          Nombre
          <input
            name="firstName"
            autoComplete="given-name"
            defaultValue={customer.firstName}
            pattern={NOT_BLANK}
            title={NOT_BLANK_TITLE}
            maxLength={100}
            required
          />
        </label>
        <label className="checkout-form__field">
          Apellido
          <input
            name="lastName"
            autoComplete="family-name"
            defaultValue={customer.lastName}
            pattern={NOT_BLANK}
            title={NOT_BLANK_TITLE}
            maxLength={100}
            required
          />
        </label>
      </div>
      <label className="checkout-form__field">
        Correo electrónico
        <input
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={customer.email}
          maxLength={255}
          required
        />
      </label>
      <label className="checkout-form__field">
        Teléfono
        <input
          name="phone"
          type="tel"
          autoComplete="tel-national"
          defaultValue={customer.phone}
          pattern="[0-9]{10}"
          title="10 dígitos, sin espacios ni indicativo"
          placeholder="3001234567"
          maxLength={10}
          required
        />
      </label>
      <label className="checkout-form__field">
        Dirección
        <input
          name="address"
          autoComplete="street-address"
          defaultValue={customer.address}
          pattern={NOT_BLANK}
          title={NOT_BLANK_TITLE}
          maxLength={255}
          required
        />
      </label>
      <div className="checkout-form__row">
        <label className="checkout-form__field">
          Departamento
          <select
            name="department"
            autoComplete="address-level1"
            defaultValue={customer.department}
            required
          >
            <option value="">Selecciona</option>
            {DEPARTMENTS.map((department) => (
              <option key={department}>{department}</option>
            ))}
          </select>
        </label>
        <label className="checkout-form__field">
          Ciudad
          <input
            name="city"
            autoComplete="address-level2"
            defaultValue={customer.city}
            pattern={NOT_BLANK}
            title={NOT_BLANK_TITLE}
            maxLength={100}
            required
          />
        </label>
      </div>
    </fieldset>
  );
};
