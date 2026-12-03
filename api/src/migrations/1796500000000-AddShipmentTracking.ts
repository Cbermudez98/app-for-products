import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddShipmentTracking1796500000000 implements MigrationInterface {
  name = 'AddShipmentTracking1796500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "deliveries" ADD "carrier_company" character varying(100), ADD "tracking_number" character varying(30), ADD "driver_name" character varying(100), ADD "vehicle_plate" character varying(10), ADD "estimated_delivery_at" TIMESTAMP WITH TIME ZONE, ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_deliveries_status_updated_at" ON "deliveries" ("status", "updated_at")`,
    );
    await queryRunner.query(
      `CREATE TABLE "delivery_events" ("uuid" uuid NOT NULL DEFAULT gen_random_uuid(), "delivery_uuid" uuid NOT NULL, "status" character varying(20) NOT NULL, "occurred_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_delivery_events" PRIMARY KEY ("uuid"), CONSTRAINT "FK_delivery_events_delivery" FOREIGN KEY ("delivery_uuid") REFERENCES "deliveries"("uuid") ON DELETE CASCADE)`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_delivery_events_delivery_occurred_at" ON "delivery_events" ("delivery_uuid", "occurred_at")`,
    );
    await queryRunner.query(
      `INSERT INTO "delivery_events" ("delivery_uuid", "status", "occurred_at") SELECT "d"."uuid", "d"."status", "t"."updated_at" FROM "deliveries" "d" INNER JOIN "transactions" "t" ON "t"."uuid" = "d"."transaction_uuid"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "delivery_events"`);
    await queryRunner.query(`DROP INDEX "IDX_deliveries_status_updated_at"`);
    await queryRunner.query(
      `ALTER TABLE "deliveries" DROP COLUMN "updated_at", DROP COLUMN "estimated_delivery_at", DROP COLUMN "vehicle_plate", DROP COLUMN "driver_name", DROP COLUMN "tracking_number", DROP COLUMN "carrier_company"`,
    );
  }
}
