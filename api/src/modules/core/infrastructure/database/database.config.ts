import { ConfigService } from '@nestjs/config';
import type { PostgresDataSourceOptions } from 'typeorm/driver/postgres/PostgresDataSourceOptions';
import { IEnv } from '../config/env.schema';
import { IDatabaseSecret } from '../interfaces/database.secrets';
import { SecretsManagerService } from '../secrets-manager/secrets-manager.service';

export const getDatabaseConfig = async (
  configService: ConfigService<IEnv, true>,
  secretsManagerService: SecretsManagerService,
): Promise<PostgresDataSourceOptions> => {
  const databaseSecret = await secretsManagerService.getSecret<IDatabaseSecret>(
    configService.get('SECRET_NAME', { infer: true }),
  );

  return {
    type: 'postgres',
    host: databaseSecret.host,
    port: databaseSecret.port,
    username: databaseSecret.username,
    password: databaseSecret.password,
    database: databaseSecret.dbName,
    synchronize: false,
    uuidExtension: 'pgcrypto',
    installExtensions: false,
  };
};
