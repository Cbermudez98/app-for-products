export interface ICustomer {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

const VISIBLE_EMAIL_CHARACTERS = 2;
const VISIBLE_PHONE_DIGITS = 4;

export const maskEmail = (email: string): string => {
  const [name, domain] = email.split('@');
  if (!name || !domain) return '***';
  return `${name.slice(0, VISIBLE_EMAIL_CHARACTERS)}***@${domain}`;
};

export const maskPhone = (phone: string): string => {
  const hidden = Math.max(0, phone.length - VISIBLE_PHONE_DIGITS);
  return `${'*'.repeat(hidden)}${phone.slice(hidden)}`;
};

export const maskCustomer = (customer: ICustomer): ICustomer => ({
  ...customer,
  email: maskEmail(customer.email),
  phone: maskPhone(customer.phone),
});
