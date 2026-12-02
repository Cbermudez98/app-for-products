import { DataSource } from 'typeorm';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { StockReservationService } from './stock-reservation.service';

describe('StockReservationService', () => {
  let getRawMany: jest.Mock;
  let createQueryBuilder: jest.Mock;
  let service: StockReservationService;

  beforeEach(() => {
    getRawMany = jest.fn();
    const queryBuilder = {
      select: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      groupBy: jest.fn().mockReturnThis(),
      getRawMany,
    };
    createQueryBuilder = jest.fn().mockReturnValue(queryBuilder);
    const dataSource = { manager: { createQueryBuilder } };
    service = new StockReservationService(dataSource as unknown as DataSource);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('counts the pending payments of each product', async () => {
    getRawMany.mockResolvedValue([
      { productUuid: 'product-1', reserved: '2' },
      { productUuid: 'product-2', reserved: '1' },
    ]);

    const result = await service.countReserved(['product-1', 'product-2']);

    expect(result._unsafeUnwrap()).toEqual({ 'product-1': 2, 'product-2': 1 });
  });

  it('does not query the database without products', async () => {
    const result = await service.countReserved([]);

    expect(createQueryBuilder).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap()).toEqual({});
  });

  it('reports a database failure as an unexpected error', async () => {
    getRawMany.mockRejectedValue(new Error('db down'));

    const result = await service.countReserved(['product-1']);

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(UnexpectedError);
  });
});
