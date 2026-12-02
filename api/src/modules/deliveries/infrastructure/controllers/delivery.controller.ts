import { Controller, Get, Inject, Param } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { type IDeliveryDetail } from '@modules/deliveries/domain/entity/delivery.entity';
import { UuidPipe } from '@modules/shared/infrastructure/pipes/uuid.pipe';

@Controller('transactions')
export class DeliveryController {
  constructor(
    @Inject(CONSTANTS.GET_DELIVERY_USE_CASE)
    private readonly getDeliveryUseCase: IUseCasePort<string, IDeliveryDetail>,
  ) {}

  @Get('/:id/delivery')
  getDelivery(@Param('id', UuidPipe) id: string) {
    return this.getDeliveryUseCase.execute(id);
  }
}
