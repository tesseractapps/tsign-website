import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"value" varchar NOT NULL
  );
  
  ALTER TABLE "pages" ADD COLUMN "effective_date" timestamp(3) with time zone;
  ALTER TABLE "pages" ADD COLUMN "applies_to" varchar;
  ALTER TABLE "pages" ADD COLUMN "intro" varchar;
  ALTER TABLE "pages_details" ADD CONSTRAINT "pages_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_details_order_idx" ON "pages_details" USING btree ("_order");
  CREATE INDEX "pages_details_parent_id_idx" ON "pages_details" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_details" CASCADE;
  ALTER TABLE "pages" DROP COLUMN "effective_date";
  ALTER TABLE "pages" DROP COLUMN "applies_to";
  ALTER TABLE "pages" DROP COLUMN "intro";`)
}
