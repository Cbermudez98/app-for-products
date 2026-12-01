import { Injectable, ParseUUIDPipe } from '@nestjs/common';
import { ValidationError } from '@modules/shared/domain/errors/validation.error';

@Injectable()
export class UuidPipe extends ParseUUIDPipe {
  constructor() {
    super({
      exceptionFactory: () =>
        new ValidationError([{ pointer: '#', detail: 'id must be a UUID' }]),
    });
  }
}
