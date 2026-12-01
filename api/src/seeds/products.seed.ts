import dataSourcePromise from '@modules/core/infrastructure/database/data-source';
import { ProductEntity } from '@modules/products/infrastructure/entity/product.entity';
import { PRODUCTS } from './products.data';

const seed = async (): Promise<void> => {
  const dataSource = await dataSourcePromise;
  await dataSource.initialize();

  try {
    const repository = dataSource.getRepository(ProductEntity);
    const before = await repository.count();

    // Los productos que ya existen no se modifican
    await repository
      .createQueryBuilder()
      .insert()
      .values(PRODUCTS)
      .orIgnore()
      .execute();

    const after = await repository.count();
    console.log(`Productos insertados: ${after - before}. Total: ${after}`);
  } finally {
    await dataSource.destroy();
  }
};

seed().catch((error: unknown) => {
  console.error('Error al cargar los productos:', error);
  process.exitCode = 1;
});
