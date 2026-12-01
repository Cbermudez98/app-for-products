export type PaymentStatus =
  'PENDING' | 'APPROVED' | 'DECLINED' | 'VOIDED' | 'ERROR';

export interface IPayment {
  id: string;
  reference: string;
  status: PaymentStatus;
  amountInCents: number;
}

export interface IContract {
  token: string;
  url: string;
}

export interface IAcceptance {
  terms: IContract;
  personalData: IContract;
}

export interface IEncryptionKey {
  publicKey: string;
}

export interface ICharge {
  reference: string;
  amountInCents: number;
  cardToken: string;
  email: string;
  termsToken: string;
  personalDataToken: string;
}
