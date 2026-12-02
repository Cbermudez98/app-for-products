import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Inject,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { ApiProblems } from '@modules/shared/infrastructure/decorators/api-problems.decorator';
import { UuidPipe } from '@modules/shared/infrastructure/pipes/uuid.pipe';
import {
  type ICreateTransaction,
  type IFees,
  type ITransaction,
} from '@modules/transactions/domain/entity/transaction.entity';
import { CreateTransactionDto } from '../dto/create-transaction.dto';
import {
  FeesResponseDto,
  TransactionResponseDto,
} from '../dto/transaction-response.dto';

@ApiTags('transactions')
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
  @ApiOperation({ summary: 'Fees added to every purchase' })
  @ApiOkResponse({ type: FeesResponseDto })
  getFees(): IFees {
    return this.fees;
  }

  @Post()
  @ApiOperation({
    summary: 'Pay a product with a tokenized card',
    description:
      'Idempotent by uuid: retrying with the same uuid returns the same transaction and never charges twice.',
  })
  @ApiCreatedResponse({ type: TransactionResponseDto })
  @ApiProblems(
    HttpStatus.BAD_REQUEST,
    HttpStatus.NOT_FOUND,
    HttpStatus.CONFLICT,
    HttpStatus.UNPROCESSABLE_ENTITY,
    HttpStatus.BAD_GATEWAY,
  )
  createTransaction(@Body() body: CreateTransactionDto) {
    return this.createTransactionUseCase.execute(body);
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get the status of a transaction' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Transaction uuid' })
  @ApiOkResponse({ type: TransactionResponseDto })
  @ApiProblems(HttpStatus.BAD_REQUEST, HttpStatus.NOT_FOUND)
  getTransaction(@Param('id', UuidPipe) id: string) {
    return this.getTransactionUseCase.execute(id);
  }
}
