import { ValidationError } from '@modules/shared/domain/errors/validation.error';
import { RequestValidationPipe } from '@modules/shared/infrastructure/pipes/request-validation.pipe';
import { CreateTransactionDto } from './create-transaction.dto';

const valid = {
  uuid: '142054b2-cbc1-438e-832f-15a52e5f0ca3',
  productUuid: '7d3f1a60-0000-4000-8000-000000000001',
  cardToken: 'tok',
  termsToken: 'terms',
  personalDataToken: 'personal',
  customer: {
    firstName: 'Ana',
    lastName: 'Prueba',
    email: 'test@example.com',
    phone: '3000000000',
  },
  delivery: { address: 'Calle 1', department: 'Antioquia', city: 'Medellín' },
};

const transform = (body: unknown): Promise<CreateTransactionDto> =>
  new RequestValidationPipe().transform(body, {
    type: 'body',
    metatype: CreateTransactionDto,
  }) as Promise<CreateTransactionDto>;

const pointersOf = async (body: unknown): Promise<string[]> => {
  const error: unknown = await transform(body).catch(
    (reason: unknown) => reason,
  );
  if (!(error instanceof ValidationError)) throw new Error('body was accepted');
  return error.issues.map(({ pointer }) => pointer);
};

describe('CreateTransactionDto', () => {
  it('accepts a valid body and trims the texts', async () => {
    const result = await transform({
      ...valid,
      customer: { ...valid.customer, firstName: '  Ana ' },
    });

    expect(result).toBeInstanceOf(CreateTransactionDto);
    expect(result).toEqual(valid);
  });

  it.each([undefined, null, {}])('requires every field (%p)', async (body) => {
    expect(await pointersOf(body)).toEqual(
      Object.keys(valid).map((key) => `#/${key}`),
    );
  });

  it.each([[[]], [[valid]]])('rejects an array body', async (body) => {
    expect(await pointersOf(body)).not.toHaveLength(0);
  });

  it.each([
    ['uuid', 'abc', '#/uuid'],
    ['cardToken', '   ', '#/cardToken'],
    ['cardToken', 123, '#/cardToken'],
    ['cardToken', 'x'.repeat(256), '#/cardToken'],
    ['customer', null, '#/customer'],
    ['customer', 'x', '#/customer'],
    ['customer', [], '#/customer'],
    ['customer', { ...valid.customer, email: 'x' }, '#/customer/email'],
    ['customer', { ...valid.customer, phone: '300 12' }, '#/customer/phone'],
    ['customer', { ...valid.customer, phone: 3000000000 }, '#/customer/phone'],
    ['customer', { ...valid.customer, role: 'x' }, '#/customer/role'],
    ['delivery', { ...valid.delivery, city: '' }, '#/delivery/city'],
    ['totalInCents', 1, '#/totalInCents'],
  ])('rejects an invalid %s (%p)', async (key, value, pointer) => {
    expect(await pointersOf({ ...valid, [key]: value })).toContain(pointer);
  });
});
