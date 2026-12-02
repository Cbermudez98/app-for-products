import { IValidationIssue } from '@modules/shared/domain/errors/validation.error';

/** RFC 9457. "code" y "errors" son miembros de extensión. */
export interface IProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance: string;
  code?: string;
  errors?: IValidationIssue[];
}
