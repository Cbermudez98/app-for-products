import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IEnv } from '@modules/core/infrastructure/config/env.schema';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import { CustomerEntity } from '@modules/customers/infrastructure/entity/customer.entity';
import { IShipmentCandidate } from '@modules/deliveries/domain/entity/delivery.entity';
import { DeliveriesModule } from '@modules/deliveries/infrastructure/deliveries.module';
import { DeliveryEventEntity } from '@modules/deliveries/infrastructure/entity/delivery-event.entity';
import { DeliveryEntity } from '@modules/deliveries/infrastructure/entity/delivery.entity';
import { PaymentsModule } from '@modules/payments/infrastructure/payments.module';
import { CreateTransactionUseCase } from '../application/create-transaction-use-case';
import { GetTransactionUseCase } from '../application/get-transaction-use-case';
import { SyncTransactionUseCase } from '../application/sync-transaction-use-case';
import { IFees } from '../domain/entity/transaction.entity';
import { ITransactionPort } from '../domain/port/transaction.port';
import { TransactionController } from './controllers/transaction.controller';
import { TransactionEntity } from './entity/transaction.entity';
import { StockReservationService } from './services/stock-reservation.service';
import { TransactionSyncService } from './services/transaction-sync.service';
import { TransactionService } from './services/transaction.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TransactionEntity,
      CustomerEntity,
      DeliveryEntity,
      DeliveryEventEntity,
    ]),
    PaymentsModule,
    DeliveriesModule,
  ],
  providers: [
    TransactionSyncService,
    {
      provide: CONSTANTS.STOCK_RESERVATION_PORT,
      useClass: StockReservationService,
    },
    {
      provide: CONSTANTS.TRANSACTION_PORT,
      useClass: TransactionService,
    },
    {
      provide: CONSTANTS.FEES,
      useFactory: (configService: ConfigService<IEnv, true>): IFees => ({
        baseFeeInCents: configService.get('BASE_FEE_IN_CENTS', { infer: true }),
        deliveryFeeInCents: configService.get('DELIVERY_FEE_IN_CENTS', {
          infer: true,
        }),
      }),
      inject: [ConfigService],
    },
    {
      provide: CONSTANTS.SYNC_TRANSACTION_USE_CASE,
      useFactory: (
        transaction: ITransactionPort,
        gateway: IPaymentGatewayPort,
        startShipment: IUseCasePort<IShipmentCandidate, void>,
      ) => new SyncTransactionUseCase(transaction, gateway, startShipment),
      inject: [
        CONSTANTS.TRANSACTION_PORT,
        CONSTANTS.PAYMENT_GATEWAY_PORT,
        CONSTANTS.START_SHIPMENT_USE_CASE,
      ],
    },
    {
      provide: CONSTANTS.CREATE_TRANSACTION_USE_CASE,
      useFactory: (
        transaction: ITransactionPort,
        gateway: IPaymentGatewayPort,
        fees: IFees,
      ) => new CreateTransactionUseCase(transaction, gateway, fees),
      inject: [
        CONSTANTS.TRANSACTION_PORT,
        CONSTANTS.PAYMENT_GATEWAY_PORT,
        CONSTANTS.FEES,
      ],
    },
    {
      provide: CONSTANTS.GET_TRANSACTION_USE_CASE,
      useFactory: (transaction: ITransactionPort) =>
        new GetTransactionUseCase(transaction),
      inject: [CONSTANTS.TRANSACTION_PORT],
    },
  ],
  controllers: [TransactionController],
  exports: [CONSTANTS.STOCK_RESERVATION_PORT],
})
export class TransactionsModule {}
