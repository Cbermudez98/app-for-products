import { ApiProperty } from '@nestjs/swagger';
import {
  IAcceptance,
  IContract,
  IEncryptionKey,
} from '@modules/payments/domain/entity/payment.entity';

export class ContractDto implements IContract {
  @ApiProperty({ description: 'Token that proves the customer accepted it' })
  token: string;

  @ApiProperty({ format: 'uri', description: 'Document to read' })
  url: string;
}

export class AcceptanceResponseDto implements IAcceptance {
  @ApiProperty({ type: ContractDto })
  terms: ContractDto;

  @ApiProperty({ type: ContractDto })
  personalData: ContractDto;
}

export class EncryptionKeyResponseDto implements IEncryptionKey {
  @ApiProperty({ description: 'PEM key to encrypt the card in the browser' })
  publicKey: string;
}
