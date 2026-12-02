import { Controller, Get, HttpStatus, Inject, Param } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { type IDeliveryDetail } from '@modules/deliveries/domain/entity/delivery.entity';
import { ApiProblems } from '@modules/shared/infrastructure/decorators/api-problems.decorator';
import { UuidPipe } from '@modules/shared/infrastructure/pipes/uuid.pipe';
import { DeliveryResponseDto } from '../dto/delivery-response.dto';

@ApiTags('deliveries')
@Controller('transactions')
export class DeliveryController {
  constructor(
    @Inject(CONSTANTS.GET_DELIVERY_USE_CASE)
    private readonly getDeliveryUseCase: IUseCasePort<string, IDeliveryDetail>,
  ) {}

  @Get('/:id/delivery')
  @ApiOperation({ summary: 'Get the delivery of a transaction' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Transaction uuid' })
  @ApiOkResponse({ type: DeliveryResponseDto })
  @ApiProblems(HttpStatus.BAD_REQUEST, HttpStatus.NOT_FOUND)
  getDelivery(@Param('id', UuidPipe) id: string) {
    return this.getDeliveryUseCase.execute(id);
  }
}
