import { IValidationIssue } from '@modules/shared/domain/errors/validation.error';

export interface IProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance: string;
  code?: string;
  errors?: IValidationIssue[];
}
