import { DomainError } from '@modules/shared/domain/errors/domain.error';

export class PaymentNotFoundError extends DomainError {
  readonly kind = 'NOT_FOUND';
  readonly code = 'payment-not-found';
  readonly title = 'Payment not found';

  constructor() {
    super('The payment gateway does not know this payment');
  }
}

export class PaymentRejectedError extends DomainError {
  readonly kind = 'REJECTED';
  readonly code = 'payment-rejected';
  readonly title = 'Payment rejected';

  constructor() {
    super('The payment gateway rejected the payment data');
  }
}

export class PaymentGatewayRefusedError extends DomainError {
  readonly kind = 'EXTERNAL_FAILURE';
  readonly code = 'payment-gateway-refused';
  readonly title = 'Payment gateway refused the request';

  constructor() {
    super('The payment gateway did not accept the request');
  }
}

export class PaymentResultUnknownError extends DomainError {
  readonly kind = 'EXTERNAL_TIMEOUT';
  readonly code = 'payment-result-unknown';
  readonly title = 'Payment result unknown';

  constructor() {
    super('The payment gateway did not give a valid response');
  }
}

export class PaymentCredentialsUnavailableError extends DomainError {
  readonly kind = 'EXTERNAL_FAILURE';
  readonly code = 'payment-credentials-unavailable';
  readonly title = 'Payment credentials unavailable';

  constructor() {
    super('The payment gateway keys could not be read');
  }
}
