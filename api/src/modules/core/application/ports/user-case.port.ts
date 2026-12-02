import type { ResultAsync } from 'neverthrow';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';

export interface IUseCasePort<
  T = Record<string, any>,
  K = Record<string, any>,
> {
  execute(payload?: T, ...data: any): ResultAsync<K, DomainError>;
}
