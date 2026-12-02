import { Controller, Get, HttpStatus, Inject, Param } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { type ICustomer } from '@modules/customers/domain/entity/customer.entity';
import { ApiProblems } from '@modules/shared/infrastructure/decorators/api-problems.decorator';
import { UuidPipe } from '@modules/shared/infrastructure/pipes/uuid.pipe';
import { CustomerResponseDto } from '../dto/customer-response.dto';

@ApiTags('customers')
@Controller('transactions')
export class CustomerController {
  constructor(
    @Inject(CONSTANTS.GET_CUSTOMER_USE_CASE)
    private readonly getCustomerUseCase: IUseCasePort<string, ICustomer>,
  ) {}

  @Get('/:id/customer')
  @ApiOperation({
    summary: 'Get the buyer of a transaction with masked contact data',
  })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Transaction uuid' })
  @ApiOkResponse({ type: CustomerResponseDto })
  @ApiProblems(HttpStatus.BAD_REQUEST, HttpStatus.NOT_FOUND)
  getCustomer(@Param('id', UuidPipe) id: string) {
    return this.getCustomerUseCase.execute(id);
  }
}
