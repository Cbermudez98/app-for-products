import { Module } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { GetCustomerUseCase } from '../application/get-customer-use-case';
import { ICustomerPort } from '../domain/port/customer.port';
import { CustomerController } from './controllers/customer.controller';
import { CustomerService } from './services/customer.service';

@Module({
  providers: [
    {
      provide: CONSTANTS.CUSTOMER_PORT,
      useClass: CustomerService,
    },
    {
      provide: CONSTANTS.GET_CUSTOMER_USE_CASE,
      useFactory: (customerPort: ICustomerPort) =>
        new GetCustomerUseCase(customerPort),
      inject: [CONSTANTS.CUSTOMER_PORT],
    },
  ],
  controllers: [CustomerController],
})
export class CustomersModule {}
