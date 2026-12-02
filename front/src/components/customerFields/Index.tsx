import { useState } from "react";
import { useStore } from "react-redux";
import type { RootState } from "../../redux/store";
import { DEPARTMENTS } from "../../utils/constants/departments";
import { FormRow, FormSection } from "../formSection/Index";
import { Input } from "../input/Index";
import { Select } from "../select/Index";

const NOT_BLANK = {
  pattern: ".*\\S.*",
  title: "Este campo no puede estar vacío",
  required: true,
};

export const CustomerFields = () => {
  const store = useStore<RootState>();
  const [customer] = useState(() => store.getState().customer);

  return (
    <FormSection title="Tus datos">
      <FormRow>
        <Input
          {...NOT_BLANK}
          label="Nombre"
          name="firstName"
          autoComplete="given-name"
          defaultValue={customer.firstName}
          maxLength={100}
        />
        <Input
          {...NOT_BLANK}
          label="Apellido"
          name="lastName"
          autoComplete="family-name"
          defaultValue={customer.lastName}
          maxLength={100}
        />
      </FormRow>
      <Input
        label="Correo electrónico"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={customer.email}
        maxLength={255}
        required
      />
      <Input
        label="Teléfono"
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
      <Input
        {...NOT_BLANK}
        label="Dirección"
        name="address"
        autoComplete="street-address"
        defaultValue={customer.address}
        maxLength={255}
      />
      <FormRow>
        <Select
          label="Departamento"
          name="department"
          autoComplete="address-level1"
          defaultValue={customer.department}
          options={DEPARTMENTS}
          placeholder="Selecciona"
          required
        />
        <Input
          {...NOT_BLANK}
          label="Ciudad"
          name="city"
          autoComplete="address-level2"
          defaultValue={customer.city}
          maxLength={100}
        />
      </FormRow>
    </FormSection>
  );
};
