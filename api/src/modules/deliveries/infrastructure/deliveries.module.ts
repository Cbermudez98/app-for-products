import { Module } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { GetDeliveryUseCase } from '../application/get-delivery-use-case';
import { IDeliveryPort } from '../domain/port/delivery.port';
import { DeliveryController } from './controllers/delivery.controller';
import { DeliveryService } from './services/delivery.service';

@Module({
  providers: [
    {
      provide: CONSTANTS.DELIVERY_PORT,
      useClass: DeliveryService,
    },
    {
      provide: CONSTANTS.GET_DELIVERY_USE_CASE,
      useFactory: (deliveryPort: IDeliveryPort) =>
        new GetDeliveryUseCase(deliveryPort),
      inject: [CONSTANTS.DELIVERY_PORT],
    },
  ],
  controllers: [DeliveryController],
})
export class DeliveriesModule {}
