import { Server } from 'node:http';
import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  INestApplication,
  Post,
} from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { Type } from 'class-transformer';
import { IsEmail, IsObject, ValidateNested } from 'class-validator';
import request from 'supertest';
import {
  PaymentGatewayRefusedError,
  PaymentNotFoundError,
  PaymentRejectedError,
  PaymentResultUnknownError,
} from '@modules/payments/domain/errors/payment.errors';
import { ProductOutOfStockError } from '@modules/products/domain/errors/product.errors';
import { IsText } from '@modules/shared/infrastructure/decorators/is-text.decorator';
import { RequestValidationPipe } from '@modules/shared/infrastructure/pipes/request-validation.pipe';
import { ProblemDetailsFilter } from './problem-details.filter';

class CustomerDto {
  @IsEmail()
  email: string;
}

class BodyDto {
  @IsText(10)
  name: string;

  @IsObject()
  @ValidateNested()
  @Type(() => CustomerDto)
  customer: CustomerDto;
}

const ERRORS: Record<string, Error> = {
  conflict: new ProductOutOfStockError('p-1'),
  'not-found': new PaymentNotFoundError(),
  rejected: new PaymentRejectedError(),
  refused: new PaymentGatewayRefusedError(),
  unknown: new PaymentResultUnknownError(),
  forbidden: new ForbiddenException('No access'),
  bug: new Error('password=secret'),
};

@Controller()
class TestController {
  @Get('conflict') conflict() {
    throw ERRORS.conflict;
  }
  @Get('not-found') notFound() {
    throw ERRORS['not-found'];
  }
  @Get('rejected') rejected() {
    throw ERRORS.rejected;
  }
  @Get('refused') refused() {
    throw ERRORS.refused;
  }
  @Get('unknown') unknown() {
    throw ERRORS.unknown;
  }
  @Get('forbidden') forbidden() {
    throw ERRORS.forbidden;
  }
  @Get('bug') bug() {
    throw ERRORS.bug;
  }
  @Post('validate') validate(@Body() body: BodyDto) {
    return body;
  }
}

describe('ProblemDetailsFilter', () => {
  let app: INestApplication<Server>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [TestController],
      providers: [
        { provide: APP_FILTER, useClass: ProblemDetailsFilter },
        { provide: APP_PIPE, useClass: RequestValidationPipe },
      ],
    }).compile();
    app = module.createNestApplication({ logger: false });
    await app.init();
  });

  afterAll(() => app.close());

  const get = (path: string) => request(app.getHttpServer()).get(path);

  it('describes a domain error following RFC 9457', async () => {
    const response = await get('/conflict?token=abc').buffer(true);

    expect(response.status).toBe(409);
    expect(response.headers['content-type']).toBe('application/problem+json');
    expect(JSON.parse(response.text)).toEqual({
      type: '/problems/product-out-of-stock',
      title: 'Product out of stock',
      status: 409,
      detail: 'Product p-1 has no units available',
      instance: '/conflict',
      code: 'product-out-of-stock',
    });
  });

  it.each([
    ['not-found', 404],
    ['rejected', 422],
    ['refused', 502],
    ['unknown', 504],
  ])('maps %s to %i', async (path, status) => {
    const response = await get(`/${path}`).buffer(true);

    expect(response.status).toBe(status);
    expect(JSON.parse(response.text)).toMatchObject({ status });
  });

  it('lists every invalid field', async () => {
    const response = await request(app.getHttpServer())
      .post('/validate')
      .send({ customer: { email: 'x' } })
      .buffer(true);

    expect(response.status).toBe(400);
    expect(JSON.parse(response.text)).toMatchObject({
      code: 'validation-error',
      errors: [{ pointer: '#/name' }, { pointer: '#/customer/email' }],
    });
  });

  it.each([
    ['/forbidden', 403, 'Forbidden'],
    ['/missing', 404, 'Not Found'],
  ])('keeps framework errors (%s)', async (path, status, title) => {
    const response = await get(path).buffer(true);

    expect(response.headers['content-type']).toBe('application/problem+json');
    expect(JSON.parse(response.text)).toMatchObject({
      type: 'about:blank',
      status,
      title,
    });
  });

  it.each([
    ['{"name":', 400],
    [JSON.stringify({ name: 'x'.repeat(200_000) }), 413],
  ])('handles unreadable bodies', async (body, status) => {
    const response = await request(app.getHttpServer())
      .post('/validate')
      .set('Content-Type', 'application/json')
      .send(body)
      .buffer(true);

    expect(response.status).toBe(status);
    expect(response.headers['content-type']).toBe('application/problem+json');
  });

  it('hides the details of unexpected errors', async () => {
    const response = await get('/bug').buffer(true);

    expect(response.status).toBe(500);
    expect(response.text).not.toContain('secret');
  });
});
