import type { ResultAsync } from 'neverthrow';
import { IHttpRequest } from '../entity/http.entity';
import { HttpError } from '../errors/http.error';

export interface IHttpPort {
  request<T = void>(request: IHttpRequest): ResultAsync<T, HttpError>;
}
