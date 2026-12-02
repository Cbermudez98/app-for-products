import { type INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { okAsync } from 'neverthrow';
import request from 'supertest';
import { type App } from 'supertest/types';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { ProductController } from '@modules/products/infrastructure/controllers/product.controller';
import { configureApp, parseOrigins } from './app.setup';

describe('configureApp', () => {
  let app: INestApplication<App>;
  let env: Record<string, string>;

  const createApp = async () => {
    const module = await Test.createTestingModule({
      controllers: [ProductController],
      providers: [
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => env[key]),
          },
        },
        {
          provide: CONSTANTS.GET_PRODUCT_USE_CASE,
          useValue: { execute: jest.fn().mockReturnValue(okAsync([])) },
        },
        {
          provide: CONSTANTS.GET_PRODUCT_BY_ID_USE_CASE,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    const nestApp = configureApp(module.createNestApplication());
    await nestApp.init();
    return nestApp as INestApplication<App>;
  };

  beforeEach(async () => {
    env = {
      CORS_ORIGINS: 'https://store.test, https://admin.test/',
      PUBLIC_BASE_PATH: '',
    };
    app = await createApp();
  });

  afterEach(async () => {
    await app.close();
  });

  it('serves the routes under the version prefix', async () => {
    await request(app.getHttpServer()).get('/api/v1/products').expect(200);
    await request(app.getHttpServer()).get('/products').expect(404);
  });

  it('adds the security headers', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/products');

    expect(response.headers).toMatchObject({
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'SAMEORIGIN',
      'strict-transport-security': expect.stringContaining('max-age='),
      'content-security-policy': expect.stringContaining("default-src 'self'"),
    });
    expect(response.headers).not.toHaveProperty('x-powered-by');
  });

  it('allows the configured origins', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/products')
      .set('Origin', 'https://admin.test');

    expect(response.headers['access-control-allow-origin']).toBe(
      'https://admin.test',
    );
  });

  it('does not allow other origins', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/products')
      .set('Origin', 'https://evil.test');

    expect(response.headers).not.toHaveProperty('access-control-allow-origin');
  });

  it('answers the preflight only for the used methods', async () => {
    const response = await request(app.getHttpServer())
      .options('/api/v1/products')
      .set('Origin', 'https://store.test')
      .set('Access-Control-Request-Method', 'POST')
      .expect(204);

    expect(response.headers['access-control-allow-methods']).toBe('GET,POST');
    expect(response.headers['access-control-max-age']).toBe('600');
  });

  it('publishes the documentation', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);

    const document = response.body as {
      info: { title: string };
      servers: unknown[];
      paths: Record<string, unknown>;
    };
    expect(document.info.title).toBe('Store API');
    expect(document.servers).toEqual([]);
    expect(Object.keys(document.paths)).toEqual([
      '/api/v1/products',
      '/api/v1/products/{id}',
    ]);
  });

  it('points the documentation to the public base path', async () => {
    await app.close();
    env.PUBLIC_BASE_PATH = '/prod';
    app = await createApp();

    const response = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);

    expect((response.body as { servers: unknown[] }).servers).toEqual([
      { url: '/prod' },
    ]);
  });

  it('cleans the list of origins', () => {
    expect(parseOrigins(' https://a.test/ ,,https://b.test')).toEqual([
      'https://a.test',
      'https://b.test',
    ]);
  });
});
