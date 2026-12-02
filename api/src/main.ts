import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { IEnv } from './modules/core/infrastructure/config/env.schema';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get<ConfigService<IEnv, true>>(ConfigService);
  app.setGlobalPrefix('/api/v1');
  app.enableCors();
  await app.listen(configService.get('PORT', { infer: true }));
}
bootstrap();
