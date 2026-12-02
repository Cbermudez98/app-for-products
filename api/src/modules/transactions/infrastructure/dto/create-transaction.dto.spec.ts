import { ValidationError } from '@modules/shared/domain/errors/validation.error';
import { RequestValidationPipe } from '@modules/shared/infrastructure/pipes/request-validation.pipe';
import { CreateTransactionDto } from './create-transaction.dto';

describe('CreateTransactionDto', () => {
  const validBody = {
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

  let pipe: RequestValidationPipe;

  const validate = (body: unknown) =>
    pipe.transform(body, { type: 'body', metatype: CreateTransactionDto });

  const invalidPointers = async (body: unknown) => {
    const error = await validate(body).catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(ValidationError);
    return (error as ValidationError).issues.map(({ pointer }) => pointer);
  };

  beforeEach(() => {
    pipe = new RequestValidationPipe();
  });

  it('accepts a valid body and trims its texts', async () => {
    const body = {
      ...validBody,
      customer: { ...validBody.customer, firstName: '  Ana ' },
    };

    const dto = (await validate(body)) as CreateTransactionDto;

    expect(dto).toBeInstanceOf(CreateTransactionDto);
    expect(dto).toEqual(validBody);
  });

  it('requires every field', async () => {
    const pointers = await invalidPointers({});

    expect(pointers).toEqual([
      '#/uuid',
      '#/productUuid',
      '#/cardToken',
      '#/termsToken',
      '#/personalDataToken',
      '#/customer',
      '#/delivery',
    ]);
  });

  it('rejects an empty body', async () => {
    const pointers = await invalidPointers(undefined);

    expect(pointers).toContain('#/uuid');
  });

  it('rejects an array as body', async () => {
    const pointers = await invalidPointers([validBody]);

    expect(pointers.length).toBeGreaterThan(0);
  });

  it('rejects an invalid uuid', async () => {
    const pointers = await invalidPointers({ ...validBody, uuid: 'abc' });

    expect(pointers).toEqual(['#/uuid']);
  });

  it('rejects a card token with only spaces', async () => {
    const pointers = await invalidPointers({ ...validBody, cardToken: '   ' });

    expect(pointers).toEqual(['#/cardToken']);
  });

  it('rejects a customer that is not an object', async () => {
    const pointers = await invalidPointers({ ...validBody, customer: 'Ana' });

    expect(pointers).toEqual(['#/customer']);
  });

  it('rejects an invalid email', async () => {
    const pointers = await invalidPointers({
      ...validBody,
      customer: { ...validBody.customer, email: 'ana' },
    });

    expect(pointers).toEqual(['#/customer/email']);
  });

  it('rejects a phone without 10 digits', async () => {
    const pointers = await invalidPointers({
      ...validBody,
      customer: { ...validBody.customer, phone: '300 12' },
    });

    expect(pointers).toEqual(['#/customer/phone']);
  });

  it('rejects an empty city', async () => {
    const pointers = await invalidPointers({
      ...validBody,
      delivery: { ...validBody.delivery, city: '' },
    });

    expect(pointers).toEqual(['#/delivery/city']);
  });

  it('rejects fields that are not part of the request', async () => {
    const pointers = await invalidPointers({ ...validBody, totalInCents: 1 });

    expect(pointers).toEqual(['#/totalInCents']);
  });
});
