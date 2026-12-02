import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTransactions1796155800000 implements MigrationInterface {
  name = 'CreateTransactions1796155800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "customers" ("uuid" uuid NOT NULL DEFAULT gen_random_uuid(), "first_name" character varying(100) NOT NULL, "last_name" character varying(100) NOT NULL, "email" character varying(255) NOT NULL, "phone" character varying(20) NOT NULL, CONSTRAINT "PK_customers" PRIMARY KEY ("uuid"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "transactions" ("uuid" uuid NOT NULL, "product_uuid" uuid NOT NULL, "customer_uuid" uuid NOT NULL, "status" character varying(20) NOT NULL DEFAULT 'PENDING', "gateway_id" character varying(100), "product_amount_in_cents" bigint NOT NULL, "base_fee_in_cents" bigint NOT NULL, "delivery_fee_in_cents" bigint NOT NULL, "total_in_cents" bigint NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_transactions" PRIMARY KEY ("uuid"), CONSTRAINT "FK_transactions_product" FOREIGN KEY ("product_uuid") REFERENCES "products"("uuid"), CONSTRAINT "FK_transactions_customer" FOREIGN KEY ("customer_uuid") REFERENCES "customers"("uuid"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_transactions_product_status" ON "transactions" ("product_uuid", "status")`,
    );
    await queryRunner.query(
      `CREATE TABLE "deliveries" ("uuid" uuid NOT NULL DEFAULT gen_random_uuid(), "transaction_uuid" uuid NOT NULL, "product_uuid" uuid, "address" character varying(255) NOT NULL, "department" character varying(100) NOT NULL, "city" character varying(100) NOT NULL, "status" character varying(20) NOT NULL DEFAULT 'PENDING', CONSTRAINT "PK_deliveries" PRIMARY KEY ("uuid"), CONSTRAINT "REL_deliveries_transaction" UNIQUE ("transaction_uuid"), CONSTRAINT "FK_deliveries_transaction" FOREIGN KEY ("transaction_uuid") REFERENCES "transactions"("uuid"), CONSTRAINT "FK_deliveries_product" FOREIGN KEY ("product_uuid") REFERENCES "products"("uuid"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "deliveries"`);
    await queryRunner.query(`DROP TABLE "transactions"`);
    await queryRunner.query(`DROP TABLE "customers"`);
  }
}
