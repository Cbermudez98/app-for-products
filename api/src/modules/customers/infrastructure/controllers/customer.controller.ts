import { Controller, Get, Inject, Param } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { type ICustomer } from '@modules/customers/domain/entity/customer.entity';
import { UuidPipe } from '@modules/shared/infrastructure/pipes/uuid.pipe';

@Controller('transactions')
export class CustomerController {
  constructor(
    @Inject(CONSTANTS.GET_CUSTOMER_USE_CASE)
    private readonly getCustomerUseCase: IUseCasePort<string, ICustomer>,
  ) {}

  @Get('/:id/customer')
  getCustomer(@Param('id', UuidPipe) id: string) {
    return this.getCustomerUseCase.execute(id);
  }
}
