import { HttpService as NestHttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { isAxiosError } from 'axios';
import { err, ok, Result, ResultAsync } from 'neverthrow';
import { firstValueFrom } from 'rxjs';
import { HttpError } from '@modules/shared/domain/errors/http.error';
import { IHttpRequest } from '@modules/shared/domain/entity/http.entity';
import { IHttpPort } from '@modules/shared/domain/port/http.port';

const DEFAULT_TIMEOUT_MS = 15_000;

@Injectable()
export class HttpService implements IHttpPort {
  constructor(private readonly httpService: NestHttpService) {}

  request<T = void>({
    url,
    method = 'GET',
    headers,
    params,
    body,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  }: IHttpRequest): ResultAsync<T, HttpError> {
    return ResultAsync.fromPromise(
      this.send({ url, method, headers, params, body, timeoutMs }),
      (error) => this.toHttpError(error),
    ).andThen((text) => this.parse<T>(text));
  }

  private async send({
    body,
    timeoutMs,
    ...request
  }: IHttpRequest): Promise<string> {
    const { data } = await firstValueFrom(
      this.httpService.request<string>({
        ...request,
        data: body,
        timeout: timeoutMs,
        signal: timeoutMs ? AbortSignal.timeout(timeoutMs) : undefined,
        responseType: 'text',
        transformResponse: (text: string) => text,
      }),
    );
    return data;
  }

  private parse<T>(text: string): Result<T, HttpError> {
    if (!text) return ok(undefined as T);
    try {
      return ok(JSON.parse(text) as T);
    } catch {
      return err(new HttpError('Invalid JSON response', null, text));
    }
  }

  private toHttpError(error: unknown): HttpError {
    if (!isAxiosError<string>(error)) {
      return new HttpError(String(error), null);
    }
    return new HttpError(
      error.message,
      error.response?.status ?? null,
      error.response?.data,
    );
  }
}
