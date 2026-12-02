import { DomainError } from './domain.error';

export interface IValidationIssue {
  /** Puntero JSON al campo, por ejemplo "#/customer/email". */
  pointer: string;
  detail: string;
}

export class ValidationError extends DomainError {
  readonly kind = 'VALIDATION';
  readonly code = 'validation-error';
  readonly title = 'Validation error';

  constructor(readonly issues: IValidationIssue[]) {
    super('The request has invalid data');
  }
}
