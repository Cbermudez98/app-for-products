import { useState } from "react";
import { useStore } from "react-redux";
import type { RootState } from "../../redux/store";
import { DEPARTMENTS } from "../../utils/constants/departments";
import { FormRow, FormSection } from "../formSection/Index";
import { Input } from "../input/Index";
import { Select } from "../select/Index";
import { useTranslation } from "../../i18n/useTranslation";

export const CustomerFields = () => {
  const { t } = useTranslation();
  const NOT_BLANK = {
    pattern: ".*\\S.*",
    title: t("customer.notBlank"),
    required: true,
  };
  const store = useStore<RootState>();
  const [customer] = useState(() => store.getState().customer);

  return (
    <FormSection title={t("customer.section")}>
      <FormRow>
        <Input
          {...NOT_BLANK}
          label={t("customer.firstName")}
          name="firstName"
          autoComplete="given-name"
          defaultValue={customer.firstName}
          maxLength={100}
        />
        <Input
          {...NOT_BLANK}
          label={t("customer.lastName")}
          name="lastName"
          autoComplete="family-name"
          defaultValue={customer.lastName}
          maxLength={100}
        />
      </FormRow>
      <Input
        label={t("customer.email")}
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={customer.email}
        maxLength={255}
        required
      />
      <Input
        label={t("customer.phone")}
        name="phone"
        type="tel"
        autoComplete="tel-national"
        defaultValue={customer.phone}
        pattern="[0-9]{10}"
        title={t("customer.phoneTitle")}
        placeholder="3001234567"
        maxLength={10}
        required
      />
      <Input
        {...NOT_BLANK}
        label={t("customer.address")}
        name="address"
        autoComplete="street-address"
        defaultValue={customer.address}
        maxLength={255}
      />
      <FormRow>
        <Select
          label={t("customer.department")}
          name="department"
          autoComplete="address-level1"
          defaultValue={customer.department}
          options={DEPARTMENTS}
          placeholder={t("customer.select")}
          required
        />
        <Input
          {...NOT_BLANK}
          label={t("customer.city")}
          name="city"
          autoComplete="address-level2"
          defaultValue={customer.city}
          maxLength={100}
        />
      </FormRow>
    </FormSection>
  );
};
