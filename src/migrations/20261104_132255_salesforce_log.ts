import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_salesforce_log_event" AS ENUM('signup', 'payment', 'subscription');
  CREATE TYPE "public"."enum_salesforce_log_status" AS ENUM('sending', 'sent', 'failed', 'covered');
  CREATE TABLE "salesforce_log" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"event" "enum_salesforce_log_event" NOT NULL,
  	"status" "enum_salesforce_log_status" NOT NULL,
  	"attempts" numeric DEFAULT 0,
  	"key" varchar NOT NULL,
  	"email" varchar,
  	"stripe_subscription_id" varchar,
  	"stripe_event_id" varchar,
  	"method" varchar,
  	"path" varchar,
  	"response_status" numeric,
  	"request" jsonb,
  	"response" varchar,
  	"error" varchar,
  	"state" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "email_settings" ALTER COLUMN "footer" SET DEFAULT 'T sign · Sign it. Sort it. Move on.';
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "salesforce_log_id" integer;
  CREATE UNIQUE INDEX "salesforce_log_key_idx" ON "salesforce_log" USING btree ("key");
  CREATE INDEX "salesforce_log_stripe_subscription_id_idx" ON "salesforce_log" USING btree ("stripe_subscription_id");
  CREATE INDEX "salesforce_log_updated_at_idx" ON "salesforce_log" USING btree ("updated_at");
  CREATE INDEX "salesforce_log_created_at_idx" ON "salesforce_log" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_salesforce_log_fk" FOREIGN KEY ("salesforce_log_id") REFERENCES "public"."salesforce_log"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_salesforce_log_id_idx" ON "payload_locked_documents_rels" USING btree ("salesforce_log_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "salesforce_log" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "salesforce_log" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_salesforce_log_fk";
  
  DROP INDEX "payload_locked_documents_rels_salesforce_log_id_idx";
  ALTER TABLE "email_settings" ALTER COLUMN "footer" SET DEFAULT 'Tsign · Sign it. Sort it. Move on.';
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "salesforce_log_id";
  DROP TYPE "public"."enum_salesforce_log_event";
  DROP TYPE "public"."enum_salesforce_log_status";`)
}
