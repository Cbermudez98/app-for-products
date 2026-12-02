import { maskCustomer, maskEmail, maskPhone } from './customer.entity';

describe('Customer masking', () => {
  it('keeps the first two characters and the domain of an email', () => {
    expect(maskEmail('ana.prueba@example.com')).toBe('an***@example.com');
  });

  it('hides an email that has no domain', () => {
    expect(maskEmail('ana')).toBe('***');
  });

  it('keeps the last four digits of a phone', () => {
    expect(maskPhone('3001234567')).toBe('******4567');
  });

  it('does not hide anything of a phone with four digits or less', () => {
    expect(maskPhone('4567')).toBe('4567');
  });

  it('masks the email and phone of a customer and keeps the name', () => {
    const customer = {
      firstName: 'Ana',
      lastName: 'Prueba',
      email: 'ana@example.com',
      phone: '3001234567',
    };

    expect(maskCustomer(customer)).toEqual({
      firstName: 'Ana',
      lastName: 'Prueba',
      email: 'an***@example.com',
      phone: '******4567',
    });
  });
});
