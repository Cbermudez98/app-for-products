import { Injectable, ValidationError, ValidationPipe } from '@nestjs/common';
import {
  IValidationIssue,
  ValidationError as DomainValidationError,
} from '@modules/shared/domain/errors/validation.error';

const toIssues = (
  errors: ValidationError[],
  parent = '#',
): IValidationIssue[] =>
  errors.flatMap(({ property, constraints = {}, children = [] }) => {
    const pointer = property ? `${parent}/${property}` : parent;
    return [
      ...Object.values(constraints).map((detail) => ({ pointer, detail })),
      ...toIssues(children, pointer),
    ];
  });

@Injectable()
export class RequestValidationPipe extends ValidationPipe {
  constructor() {
    super({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      // Sin esto, un arreglo como body se salta la validación
      forbidUnknownValues: true,
      stopAtFirstError: true,
      exceptionFactory: (errors) => new DomainValidationError(toIssues(errors)),
    });
  }
}
