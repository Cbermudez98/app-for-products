import { createServer, Server } from 'node:http';
import { AddressInfo } from 'node:net';
import { HttpModule } from '@nestjs/axios';
import { Test } from '@nestjs/testing';
import { HttpError } from '@modules/shared/domain/errors/http.error';
import { HttpService } from './http.service';

describe('HttpService', () => {
  let service: HttpService;
  let server: Server;
  let url: string;

  beforeAll(async () => {
    server = createServer((req, res) => {
      const path = req.url ?? '';
      if (path.startsWith('/slow')) return;
      if (path.startsWith('/empty')) return res.writeHead(204).end();
      if (path.startsWith('/html')) return res.end('<html></html>');
      if (path.startsWith('/html-error')) return res.writeHead(403).end('<p>');
      if (path.startsWith('/error')) return res.writeHead(422).end('{"e":1}');

      let body = '';
      req.on('data', (chunk) => (body += chunk));
      req.on('end', () =>
        res.end(
          JSON.stringify({
            path,
            method: req.method,
            auth: req.headers.authorization,
            type: req.headers['content-type'],
            body,
          }),
        ),
      );
    });
    await new Promise<void>((resolve) =>
      server.listen(0, '127.0.0.1', resolve),
    );
    url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

    const module = await Test.createTestingModule({
      imports: [HttpModule],
      providers: [HttpService],
    }).compile();
    service = module.get(HttpService);
  });

  afterAll(() => {
    server.closeAllConnections();
    server.close();
  });

  it('sends the request and returns the typed response', async () => {
    const result = await service.request<Record<string, string>>({
      url: `${url}/ok`,
      method: 'POST',
      headers: { Authorization: 'Bearer key' },
      params: { q: 'a b' },
      body: { name: 'Ana' },
    });

    expect(result).toMatchObject({
      method: 'POST',
      auth: 'Bearer key',
      type: 'application/json',
      body: '{"name":"Ana"}',
    });
    expect(result.path).toMatch(/^\/ok\?q=a(\+|%20)b$/);
  });

  it('supports empty responses', async () => {
    await expect(
      service.request({ url: `${url}/empty`, method: 'DELETE' }),
    ).resolves.toBeUndefined();
  });

  it('keeps the status and body of an error response', async () => {
    await expect(
      service.request({ url: `${url}/error` }),
    ).rejects.toMatchObject({ status: 422, body: '{"e":1}' });
  });

  it.each(['html', 'slow'])('has no status when it is %s', async (path) => {
    const promise = service.request({ url: `${url}/${path}`, timeoutMs: 200 });

    await expect(promise).rejects.toBeInstanceOf(HttpError);
    await expect(promise).rejects.toMatchObject({ status: null });
  });

  it('has no status when the server is unreachable', async () => {
    await expect(
      service.request({ url: 'http://127.0.0.1:1' }),
    ).rejects.toMatchObject({ status: null });
  });

  it('does not expose the request headers in the error', async () => {
    const error: unknown = await service
      .request({ url: `${url}/error`, headers: { Authorization: 'secret' } })
      .catch((reason: unknown) => reason);

    expect(JSON.stringify(error) + String(error)).not.toContain('secret');
  });
});
