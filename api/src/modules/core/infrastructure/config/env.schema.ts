import Joi from 'joi';

export interface IEnv {
  PORT: number;
  AWS_REGION: string;
  SECRET_NAME: string;
  PAYMENT_API_URL: string;
  PAYMENT_PUBLIC_KEY: string;
  PAYMENT_PRIVATE_KEY: string;
  PAYMENT_INTEGRITY_SECRET: string;
  // Solo en local (LocalStack). El SDK de AWS la lee directo de process.env
  AWS_ENDPOINT_URL_SECRETS_MANAGER?: string;
}

export const envSchema = Joi.object<IEnv, true>({
  PORT: Joi.number().port().default(3000),
  AWS_REGION: Joi.string().trim().required(),
  SECRET_NAME: Joi.string().trim().required(),
  PAYMENT_API_URL: Joi.string().uri().required(),
  PAYMENT_PUBLIC_KEY: Joi.string().trim().required(),
  PAYMENT_PRIVATE_KEY: Joi.string().trim().required(),
  PAYMENT_INTEGRITY_SECRET: Joi.string().trim().required(),
  AWS_ENDPOINT_URL_SECRETS_MANAGER: Joi.string().uri(),
});
