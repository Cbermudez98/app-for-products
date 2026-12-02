import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProducts1796145618579 implements MigrationInterface {
  name = 'CreateProducts1796145618579';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "products" ("uuid" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying(255) NOT NULL, "description" text NOT NULL, "price" numeric(12,2) NOT NULL, "stock" integer NOT NULL DEFAULT '0', "image" text NOT NULL, CONSTRAINT "CHK_products_stock" CHECK ("stock" >= 0), CONSTRAINT "CHK_products_price" CHECK ("price" >= 0), CONSTRAINT "PK_products" PRIMARY KEY ("uuid"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "products"`);
  }
}
