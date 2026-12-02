import { type INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { IEnv } from '@modules/core/infrastructure/config/env.schema';

export const GLOBAL_PREFIX = 'api/v1';
export const DOCS_PATH = 'api/docs';

export const parseOrigins = (origins: string): string[] =>
  origins
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

export const configureApp = (app: INestApplication): INestApplication => {
  const configService = app.get<ConfigService<IEnv, true>>(ConfigService);

  app.setGlobalPrefix(GLOBAL_PREFIX);
  app.use(helmet());
  app.enableCors({
    origin: parseOrigins(configService.get('CORS_ORIGINS', { infer: true })),
    methods: ['GET', 'POST'],
    maxAge: 600,
  });

  const documentConfig = new DocumentBuilder()
    .setTitle('Store API')
    .setDescription(
      'Products, card payments, customers and deliveries. Errors follow RFC 9457 (application/problem+json).',
    )
    .setVersion('1.0');
  const publicBasePath = configService.get('PUBLIC_BASE_PATH', { infer: true });
  if (publicBasePath) {
    documentConfig.addServer(publicBasePath);
  }
  const document = SwaggerModule.createDocument(app, documentConfig.build());
  SwaggerModule.setup(DOCS_PATH, app, document);

  return app;
};
