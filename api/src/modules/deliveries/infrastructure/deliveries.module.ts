import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ModuleRef } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { IEnv } from '@modules/core/infrastructure/config/env.schema';
import { AdvanceShipmentUseCase } from '../application/advance-shipment-use-case';
import { FailStalledShipmentsUseCase } from '../application/fail-stalled-shipments-use-case';
import { GetDeliveryUseCase } from '../application/get-delivery-use-case';
import { StartShipmentUseCase } from '../application/start-shipment-use-case';
import { ICarrierPort } from '../domain/port/carrier.port';
import { IDeliveryPort } from '../domain/port/delivery.port';
import { IShipmentQueuePort } from '../domain/port/shipment-queue.port';
import { FakerCarrierService } from './carrier/faker-carrier.service';
import { ShipmentConsumer } from './consumers/shipment.consumer';
import { DeliveryController } from './controllers/delivery.controller';
import { DeliveryEventEntity } from './entity/delivery-event.entity';
import { DeliveryEntity } from './entity/delivery.entity';
import { StalledShipmentsJob } from './jobs/stalled-shipments.job';
import { InProcessShipmentQueueService } from './queue/in-process-shipment-queue.service';
import { SqsShipmentQueueService } from './queue/sqs-shipment-queue.service';
import { DeliveryService } from './services/delivery.service';

@Module({
  imports: [TypeOrmModule.forFeature([DeliveryEntity, DeliveryEventEntity])],
  providers: [
    ShipmentConsumer,
    StalledShipmentsJob,
    {
      provide: CONSTANTS.DELIVERY_PORT,
      useClass: DeliveryService,
    },
    {
      provide: CONSTANTS.CARRIER_PORT,
      useClass: FakerCarrierService,
    },
    {
      provide: CONSTANTS.SHIPMENT_QUEUE_PORT,
      useFactory: (
        configService: ConfigService<IEnv, true>,
        moduleRef: ModuleRef,
      ): IShipmentQueuePort =>
        configService.get('SHIPMENT_QUEUE_URL', { infer: true })
          ? new SqsShipmentQueueService(configService)
          : new InProcessShipmentQueueService(moduleRef, configService),
      inject: [ConfigService, ModuleRef],
    },
    {
      provide: CONSTANTS.GET_DELIVERY_USE_CASE,
      useFactory: (deliveryPort: IDeliveryPort) =>
        new GetDeliveryUseCase(deliveryPort),
      inject: [CONSTANTS.DELIVERY_PORT],
    },
    {
      provide: CONSTANTS.START_SHIPMENT_USE_CASE,
      useFactory: (shipmentQueue: IShipmentQueuePort) =>
        new StartShipmentUseCase(shipmentQueue),
      inject: [CONSTANTS.SHIPMENT_QUEUE_PORT],
    },
    {
      provide: CONSTANTS.ADVANCE_SHIPMENT_USE_CASE,
      useFactory: (
        deliveryPort: IDeliveryPort,
        carrierPort: ICarrierPort,
        shipmentQueue: IShipmentQueuePort,
      ) => new AdvanceShipmentUseCase(deliveryPort, carrierPort, shipmentQueue),
      inject: [
        CONSTANTS.DELIVERY_PORT,
        CONSTANTS.CARRIER_PORT,
        CONSTANTS.SHIPMENT_QUEUE_PORT,
      ],
    },
    {
      provide: CONSTANTS.FAIL_STALLED_SHIPMENTS_USE_CASE,
      useFactory: (deliveryPort: IDeliveryPort) =>
        new FailStalledShipmentsUseCase(deliveryPort),
      inject: [CONSTANTS.DELIVERY_PORT],
    },
  ],
  controllers: [DeliveryController],
  exports: [CONSTANTS.START_SHIPMENT_USE_CASE],
})
export class DeliveriesModule {}
