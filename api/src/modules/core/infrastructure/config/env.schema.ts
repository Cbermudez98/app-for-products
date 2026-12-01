import Joi from 'joi';

export interface IEnv {
  PORT: number;
  AWS_REGION: string;
  SECRET_NAME: string;
  // Solo en local (LocalStack). El SDK de AWS la lee directo de process.env
  AWS_ENDPOINT_URL_SECRETS_MANAGER?: string;
}

export const envSchema = Joi.object<IEnv, true>({
  PORT: Joi.number().port().default(3000),
  AWS_REGION: Joi.string().trim().required(),
  SECRET_NAME: Joi.string().trim().required(),
  AWS_ENDPOINT_URL_SECRETS_MANAGER: Joi.string().uri(),
});
