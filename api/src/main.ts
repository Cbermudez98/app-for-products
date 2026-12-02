import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { IEnv } from './modules/core/infrastructure/config/env.schema';

async function bootstrap() {
  const app = configureApp(await NestFactory.create(AppModule));
  const configService = app.get<ConfigService<IEnv, true>>(ConfigService);
  await app.listen(configService.get('PORT', { infer: true }));
}
void bootstrap();
