import { Controller, Get, HttpStatus, Inject } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import {
  type IAcceptance,
  type IEncryptionKey,
} from '@modules/payments/domain/entity/payment.entity';
import { ApiProblems } from '@modules/shared/infrastructure/decorators/api-problems.decorator';
import {
  AcceptanceResponseDto,
  EncryptionKeyResponseDto,
} from '../dto/payment-response.dto';

@ApiTags('payments')
@Controller('payments')
export class PaymentController {
  constructor(
    @Inject(CONSTANTS.GET_ACCEPTANCE_USE_CASE)
    private readonly getAcceptanceUseCase: IUseCasePort<null, IAcceptance>,
    @Inject(CONSTANTS.GET_ENCRYPTION_KEY_USE_CASE)
    private readonly getEncryptionKeyUseCase: IUseCasePort<
      null,
      IEncryptionKey
    >,
  ) {}

  @Get('acceptance')
  @ApiOperation({ summary: 'Contracts the customer must accept before paying' })
  @ApiOkResponse({ type: AcceptanceResponseDto })
  @ApiProblems(HttpStatus.BAD_GATEWAY, HttpStatus.GATEWAY_TIMEOUT)
  getAcceptance() {
    return this.getAcceptanceUseCase.execute();
  }

  @Get('encryption-key')
  @ApiOperation({ summary: 'Key to encrypt the card before tokenizing it' })
  @ApiOkResponse({ type: EncryptionKeyResponseDto })
  @ApiProblems(HttpStatus.BAD_GATEWAY, HttpStatus.GATEWAY_TIMEOUT)
  getEncryptionKey() {
    return this.getEncryptionKeyUseCase.execute();
  }
}
