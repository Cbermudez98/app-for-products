import { Injectable } from '@nestjs/common';
import { errAsync, okAsync, ResultAsync } from 'neverthrow';
import { DataSource } from 'typeorm';
import { ICustomer } from '@modules/customers/domain/entity/customer.entity';
import { CustomerNotFoundError } from '@modules/customers/domain/errors/customer.errors';
import { ICustomerPort } from '@modules/customers/domain/port/customer.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import { toDomainError } from '@modules/shared/domain/errors/unexpected.error';
import { TransactionEntity } from '@modules/transactions/infrastructure/entity/transaction.entity';

@Injectable()
export class CustomerService implements ICustomerPort {
  constructor(private readonly dataSource: DataSource) {}

  findByTransaction(
    transactionUuid: string,
  ): ResultAsync<ICustomer, DomainError> {
    return ResultAsync.fromPromise(
      this.dataSource.manager.findOne(TransactionEntity, {
        where: { uuid: transactionUuid },
        relations: { customer: true },
      }),
      toDomainError,
    ).andThen((transaction) => {
      if (!transaction) {
        return errAsync(new CustomerNotFoundError(transactionUuid));
      }
      const { firstName, lastName, email, phone } = transaction.customer;
      return okAsync({ firstName, lastName, email, phone });
    });
  }
}
