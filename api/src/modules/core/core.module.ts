import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RequestValidationPipe } from '@modules/shared/infrastructure/pipes/request-validation.pipe';
import { EnvConfigModule } from './infrastructure/config/env-config.module';
import { IEnv } from './infrastructure/config/env.schema';
import { getDatabaseConfig } from './infrastructure/database/database.config';
import { ProblemDetailsFilter } from './infrastructure/filters/problem-details.filter';
import { ResultInterceptor } from './infrastructure/interceptors/result.interceptor';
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
  providers: [
    {
      provide: APP_FILTER,
      useClass: ProblemDetailsFilter,
    },
    {
      provide: APP_PIPE,
      useClass: RequestValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResultInterceptor,
    },
  ],
})
export class CoreModule {}
