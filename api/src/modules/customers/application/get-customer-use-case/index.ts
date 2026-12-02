import type { ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import {
  ICustomer,
  maskCustomer,
} from '@modules/customers/domain/entity/customer.entity';
import { ICustomerPort } from '@modules/customers/domain/port/customer.port';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';

export class GetCustomerUseCase implements IUseCasePort<string, ICustomer> {
  constructor(private readonly customerPort: ICustomerPort) {}

  execute(transactionUuid: string): ResultAsync<ICustomer, DomainError> {
    return this.customerPort
      .findByTransaction(transactionUuid)
      .map(maskCustomer);
  }
}
