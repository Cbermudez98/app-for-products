import { Controller, Get, Inject } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import {
  type IAcceptance,
  type IEncryptionKey,
} from '@modules/payments/domain/entity/payment.entity';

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
  async getAcceptance() {
    return this.getAcceptanceUseCase.execute();
  }

  @Get('encryption-key')
  async getEncryptionKey() {
    return this.getEncryptionKeyUseCase.execute();
  }
}
