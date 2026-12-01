import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { EnvConfigModule } from '../config/env-config.module';
import { IEnv } from '../config/env.schema';
import { SecretsManagerModule } from '../secrets-manager/secrets-manager.module';
import { SecretsManagerService } from '../secrets-manager/secrets-manager.service';
import { getDatabaseConfig } from './database.config';

const SRC_DIR = join(__dirname, '../../../..');

@Module({ imports: [EnvConfigModule, SecretsManagerModule] })
class DataSourceModule {}

const createDataSource = async (): Promise<DataSource> => {
  const app = await NestFactory.createApplicationContext(DataSourceModule, {
    logger: ['error', 'warn'],
  });

  try {
    const config = await getDatabaseConfig(
      app.get<ConfigService<IEnv, true>>(ConfigService),
      app.get(SecretsManagerService),
    );

    return new DataSource({
      ...config,
      entities: [
        join(SRC_DIR, 'modules/**/infrastructure/entity/*.entity{.ts,.js}'),
      ],
      migrations: [join(SRC_DIR, 'migrations/*{.ts,.js}')],
    });
  } finally {
    await app.close();
  }
};

// Usado por el CLI de TypeORM (scripts migration:* del package.json)
export default createDataSource();
