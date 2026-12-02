import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Err, Ok } from 'neverthrow';
import { mergeMap, Observable } from 'rxjs';

@Injectable()
export class ResultInterceptor implements NestInterceptor {
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    return next
      .handle()
      .pipe(mergeMap(async (value: unknown) => this.unwrap(await value)));
  }

  private unwrap(value: unknown): unknown {
    if (value instanceof Ok) return value.value;
    if (value instanceof Err) throw value.error;
    return value;
  }
}
