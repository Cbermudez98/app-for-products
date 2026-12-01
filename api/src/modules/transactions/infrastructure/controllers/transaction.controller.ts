import { Body, Controller, Get, Inject, Param, Post } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { UuidPipe } from '@modules/shared/infrastructure/pipes/uuid.pipe';
import {
  type ICreateTransaction,
  type IFees,
  type ITransaction,
} from '@modules/transactions/domain/entity/transaction.entity';
import { CreateTransactionDto } from '../dto/create-transaction.dto';

@Controller('transactions')
export class TransactionController {
  constructor(
    @Inject(CONSTANTS.CREATE_TRANSACTION_USE_CASE)
    private readonly createTransactionUseCase: IUseCasePort<
      ICreateTransaction,
      ITransaction
    >,
    @Inject(CONSTANTS.GET_TRANSACTION_USE_CASE)
    private readonly getTransactionUseCase: IUseCasePort<
      ITransaction['uuid'],
      ITransaction
    >,
    @Inject(CONSTANTS.FEES)
    private readonly fees: IFees,
  ) {}

  @Get('fees')
  getFees(): IFees {
    return this.fees;
  }

  @Post()
  async createTransaction(@Body() body: CreateTransactionDto) {
    return this.createTransactionUseCase.execute(body);
  }

  @Get('/:id')
  async getTransaction(@Param('id', UuidPipe) id: string) {
    return this.getTransactionUseCase.execute(id);
  }
}
