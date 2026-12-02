import { PaymentStatus } from '@modules/payments/domain/entity/payment.entity';

interface IGatewayContract {
  acceptance_token: string;
  permalink: string;
}

export interface IGatewayMerchant {
  presigned_acceptance: IGatewayContract;
  presigned_personal_data_auth: IGatewayContract;
}

export interface IGatewayTransaction {
  id: string;
  reference: string;
  status: PaymentStatus;
  amount_in_cents: number;
}
