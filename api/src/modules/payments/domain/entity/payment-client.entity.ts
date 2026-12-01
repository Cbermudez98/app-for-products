/** Llave con la que se autentica cada petición. */
export type PaymentAuth = 'merchant' | 'public' | 'private';

export interface IPaymentRequest {
  path: string;
  auth: PaymentAuth;
  method?: 'GET' | 'POST';
  body?: Record<string, unknown>;
}

export interface ISignature {
  reference: string;
  amountInCents: number;
  currency: string;
}
