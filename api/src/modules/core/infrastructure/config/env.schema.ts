import Joi from 'joi';

export interface IEnv {
  PORT: number;
  AWS_REGION: string;
  SECRET_NAME: string;
  PAYMENT_API_URL: string;
  PAYMENT_PUBLIC_KEY: string;
  PAYMENT_PRIVATE_KEY: string;
  PAYMENT_INTEGRITY_SECRET: string;
  BASE_FEE_IN_CENTS: number;
  DELIVERY_FEE_IN_CENTS: number;
  CORS_ORIGINS: string;
  PUBLIC_BASE_PATH: string;
  SHIPMENT_QUEUE_URL: string;
  SHIPMENT_STEP_DELAY_SECONDS: number;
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
  BASE_FEE_IN_CENTS: Joi.number().integer().min(0).default(300000),
  DELIVERY_FEE_IN_CENTS: Joi.number().integer().min(0).default(1000000),
  CORS_ORIGINS: Joi.string().trim().default('http://localhost:5173'),
  PUBLIC_BASE_PATH: Joi.string().trim().allow('').default(''),
  SHIPMENT_QUEUE_URL: Joi.string().uri().allow('').default(''),
  SHIPMENT_STEP_DELAY_SECONDS: Joi.number()
    .integer()
    .min(0)
    .max(120)
    .default(60),
  AWS_ENDPOINT_URL_SECRETS_MANAGER: Joi.string().uri(),
});
