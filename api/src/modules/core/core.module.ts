import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnvConfigModule } from './infrastructure/config/env-config.module';
import { IEnv } from './infrastructure/config/env.schema';
import { getDatabaseConfig } from './infrastructure/database/database.config';
import { SecretsManagerModule } from './infrastructure/secrets-manager/secrets-manager.module';
import { SecretsManagerService } from './infrastructure/secrets-manager/secrets-manager.service';

@Module({
  imports: [
    EnvConfigModule,
    SecretsManagerModule,
    TypeOrmModule.forRootAsync({
      imports: [SecretsManagerModule],
      inject: [ConfigService, SecretsManagerService],
      useFactory: async (
        configService: ConfigService<IEnv, true>,
        secretsManagerService: SecretsManagerService,
      ) => ({
        ...(await getDatabaseConfig(configService, secretsManagerService)),
        autoLoadEntities: true,
      }),
    }),
  ],
})
export class CoreModule {}
