import { envSchema } from './env.schema';

describe('envSchema', () => {
  const requiredEnv = {
    AWS_REGION: 'us-east-1',
    SECRET_NAME: 'database',
    PAYMENT_API_URL: 'https://payments.test/v1',
    PAYMENT_PUBLIC_KEY: 'public',
    PAYMENT_PRIVATE_KEY: 'private',
    PAYMENT_INTEGRITY_SECRET: 'integrity',
  };

  it('fills the optional values with their defaults', () => {
    const { error, value } = envSchema.validate(requiredEnv);

    expect(error).toBeUndefined();
    expect(value).toMatchObject({
      PORT: 3000,
      BASE_FEE_IN_CENTS: 300000,
      DELIVERY_FEE_IN_CENTS: 1000000,
      PUBLIC_BASE_PATH: '',
      CORS_ORIGINS: 'http://localhost:5173',
    });
  });

  it('rejects a configuration without the payment keys', () => {
    const { error } = envSchema.validate({
      AWS_REGION: 'us-east-1',
      SECRET_NAME: 'database',
    });

    expect(error?.message).toContain('PAYMENT_API_URL');
  });

  it('rejects a negative fee', () => {
    const { error } = envSchema.validate({
      ...requiredEnv,
      BASE_FEE_IN_CENTS: -1,
    });

    expect(error?.message).toContain('BASE_FEE_IN_CENTS');
  });
});
