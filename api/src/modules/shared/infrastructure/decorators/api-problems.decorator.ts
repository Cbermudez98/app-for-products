import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

const DESCRIPTIONS: Partial<Record<HttpStatus, string>> = {
  [HttpStatus.BAD_REQUEST]: 'The request is not valid',
  [HttpStatus.NOT_FOUND]: 'The resource does not exist',
  [HttpStatus.CONFLICT]: 'The request conflicts with the current state',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'The payment gateway rejected the data',
  [HttpStatus.BAD_GATEWAY]: 'The payment gateway refused the request',
  [HttpStatus.GATEWAY_TIMEOUT]: 'The payment gateway did not answer in time',
};

const PROBLEM_SCHEMA = {
  type: 'object',
  required: ['type', 'title', 'status', 'instance'],
  properties: {
    type: { type: 'string', example: 'about:blank' },
    title: { type: 'string', example: 'Not Found' },
    status: { type: 'integer', example: 404 },
    detail: { type: 'string' },
    instance: { type: 'string', example: '/api/v1/products/7d3f1a60' },
    code: { type: 'string', example: 'product-not-found' },
    errors: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          pointer: { type: 'string', example: '#/customer/email' },
          detail: { type: 'string', example: 'email must be an email' },
        },
      },
    },
  },
};

export const ApiProblems = (...statuses: HttpStatus[]) =>
  applyDecorators(
    ...[...statuses, HttpStatus.INTERNAL_SERVER_ERROR].map((status) =>
      ApiResponse({
        status,
        description: DESCRIPTIONS[status] ?? 'Unexpected error',
        content: { 'application/problem+json': { schema: PROBLEM_SCHEMA } },
      }),
    ),
  );
