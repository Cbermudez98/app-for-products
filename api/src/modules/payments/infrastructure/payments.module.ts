import { Module } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { SecretsManagerModule } from '@modules/core/infrastructure/secrets-manager/secrets-manager.module';
import { SharedModule } from '@modules/shared/shared.module';
import { GetAcceptanceUseCase } from '../application/get-acceptance-use-case';
import { GetEncryptionKeyUseCase } from '../application/get-encryption-key-use-case';
import { IPaymentGatewayPort } from '../domain/port/payment-gateway.port';
import { PaymentController } from './controllers/payment.controller';
import { PaymentClientService } from './services/payment-client.service';
import { PaymentCredentialsService } from './services/payment-credentials.service';
import { PaymentGatewayService } from './services/payment-gateway.service';

@Module({
  imports: [SharedModule, SecretsManagerModule],
  providers: [
    PaymentCredentialsService,
    {
      provide: CONSTANTS.PAYMENT_CLIENT_PORT,
      useClass: PaymentClientService,
    },
    {
      provide: CONSTANTS.PAYMENT_GATEWAY_PORT,
      useClass: PaymentGatewayService,
    },
    {
      provide: CONSTANTS.GET_ACCEPTANCE_USE_CASE,
      useFactory: (gateway: IPaymentGatewayPort) =>
        new GetAcceptanceUseCase(gateway),
      inject: [CONSTANTS.PAYMENT_GATEWAY_PORT],
    },
    {
      provide: CONSTANTS.GET_ENCRYPTION_KEY_USE_CASE,
      useFactory: (gateway: IPaymentGatewayPort) =>
        new GetEncryptionKeyUseCase(gateway),
      inject: [CONSTANTS.PAYMENT_GATEWAY_PORT],
    },
  ],
  controllers: [PaymentController],
  exports: [CONSTANTS.PAYMENT_GATEWAY_PORT],
})
export class PaymentsModule {}
