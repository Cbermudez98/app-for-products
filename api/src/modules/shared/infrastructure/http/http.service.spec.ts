import { HttpService as NestHttpService } from '@nestjs/axios';
import { AxiosError, AxiosHeaders, AxiosResponse } from 'axios';
import { of, throwError } from 'rxjs';
import { HttpService } from './http.service';

describe('HttpService', () => {
  let nestHttpService: { request: jest.Mock };
  let service: HttpService;

  const response = (data: string, status = 200): AxiosResponse<string> => ({
    data,
    status,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

  const axiosError = (status: number, data: string): AxiosError<string> => {
    const config = {
      headers: new AxiosHeaders({ Authorization: 'Bearer secret' }),
    };
    return new AxiosError(
      'Request failed',
      'ERR_BAD_REQUEST',
      config,
      undefined,
      { ...response(data, status), config },
    );
  };

  beforeEach(() => {
    nestHttpService = { request: jest.fn() };
    service = new HttpService(nestHttpService as unknown as NestHttpService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('sends the request and parses the JSON response', async () => {
    nestHttpService.request.mockReturnValue(of(response('{"name":"Ana"}')));

    const result = await service.request<{ name: string }>({
      url: 'https://api.test/users',
      method: 'POST',
      headers: { Authorization: 'Bearer key' },
      body: { name: 'Ana' },
    });

    expect(result._unsafeUnwrap()).toEqual({ name: 'Ana' });
    expect(nestHttpService.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'https://api.test/users',
        method: 'POST',
        headers: { Authorization: 'Bearer key' },
        data: { name: 'Ana' },
        timeout: 15000,
        responseType: 'text',
      }),
    );
  });

  it('uses GET when no method is given', async () => {
    nestHttpService.request.mockReturnValue(of(response('{}')));

    await service.request({ url: 'https://api.test/users' });

    expect(nestHttpService.request).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('returns undefined for an empty response', async () => {
    nestHttpService.request.mockReturnValue(of(response('', 204)));

    const result = await service.request({ url: 'https://api.test/users/1' });

    expect(result._unsafeUnwrap()).toBeUndefined();
  });

  it('keeps the status and body of an error response', async () => {
    nestHttpService.request.mockReturnValue(
      throwError(() => axiosError(422, '{"error":"invalid"}')),
    );

    const result = await service.request({ url: 'https://api.test/users' });

    expect(result._unsafeUnwrapErr()).toMatchObject({
      status: 422,
      body: '{"error":"invalid"}',
    });
  });

  it('has no status when the response is not valid JSON', async () => {
    nestHttpService.request.mockReturnValue(of(response('<html></html>')));

    const result = await service.request({ url: 'https://api.test/users' });

    expect(result._unsafeUnwrapErr().status).toBeNull();
  });

  it('has no status when the request never gets a response', async () => {
    nestHttpService.request.mockReturnValue(
      throwError(() => new Error('socket hang up')),
    );

    const result = await service.request({ url: 'https://api.test/users' });

    expect(result._unsafeUnwrapErr()).toMatchObject({
      status: null,
      message: 'Error: socket hang up',
    });
  });

  it('does not expose the request headers in the error', async () => {
    nestHttpService.request.mockReturnValue(
      throwError(() => axiosError(401, 'unauthorized')),
    );

    const result = await service.request({ url: 'https://api.test/users' });
    const error = result._unsafeUnwrapErr();

    expect(JSON.stringify(error) + String(error)).not.toContain('secret');
  });
});
