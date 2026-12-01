import { HttpService as NestHttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { isAxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';
import { HttpError } from '@modules/shared/domain/errors/http.error';
import { IHttpRequest } from '@modules/shared/domain/entity/http.entity';
import { IHttpPort } from '@modules/shared/domain/port/http.port';

const DEFAULT_TIMEOUT_MS = 15_000;

@Injectable()
export class HttpService implements IHttpPort {
  constructor(private readonly httpService: NestHttpService) {}

  async request<T = void>({
    url,
    method = 'GET',
    headers,
    params,
    body,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  }: IHttpRequest): Promise<T> {
    return this.parse<T>(
      await this.send({ url, method, headers, params, body, timeoutMs }),
    );
  }

  private async send({
    body,
    timeoutMs,
    ...request
  }: IHttpRequest): Promise<string> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.request<string>({
          ...request,
          data: body,
          timeout: timeoutMs,
          // También corta si la conexión nunca se establece
          signal: timeoutMs ? AbortSignal.timeout(timeoutMs) : undefined,
          // Se recibe como texto para detectar un JSON inválido
          responseType: 'text',
          transformResponse: (text: string) => text,
        }),
      );
      return data;
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  private parse<T>(text: string): T {
    if (!text) return undefined as T;
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new HttpError('Invalid JSON response', null, text);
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
