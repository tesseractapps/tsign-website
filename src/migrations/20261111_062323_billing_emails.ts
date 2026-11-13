import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_billing_email_log_purpose" AS ENUM('trialStarted', 'purchaseConfirmed', 'trialConverted', 'renewalPaid', 'paymentReceived', 'cancellationScheduled', 'cancellationUndone', 'subscriptionEnded', 'subscriptionPaused', 'subscriptionResumed', 'state');
  CREATE TYPE "public"."enum_billing_email_log_status" AS ENUM('sending', 'sent', 'failed', 'state');
  ALTER TYPE "public"."enum_email_templates_purpose" ADD VALUE 'trialStarted';
  ALTER TYPE "public"."enum_email_templates_purpose" ADD VALUE 'purchaseConfirmed';
  ALTER TYPE "public"."enum_email_templates_purpose" ADD VALUE 'trialConverted';
  ALTER TYPE "public"."enum_email_templates_purpose" ADD VALUE 'renewalPaid';
  ALTER TYPE "public"."enum_email_templates_purpose" ADD VALUE 'paymentReceived';
  ALTER TYPE "public"."enum_email_templates_purpose" ADD VALUE 'cancellationScheduled';
  ALTER TYPE "public"."enum_email_templates_purpose" ADD VALUE 'cancellationUndone';
  ALTER TYPE "public"."enum_email_templates_purpose" ADD VALUE 'subscriptionEnded';
  ALTER TYPE "public"."enum_email_templates_purpose" ADD VALUE 'subscriptionPaused';
  ALTER TYPE "public"."enum_email_templates_purpose" ADD VALUE 'subscriptionResumed';
  CREATE TABLE "billing_email_log" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"purpose" "enum_billing_email_log_purpose",
  	"status" "enum_billing_email_log_status" NOT NULL,
  	"attempts" numeric DEFAULT 0,
  	"key" varchar NOT NULL,
  	"email" varchar,
  	"stripe_subscription_id" varchar,
  	"stripe_event_id" varchar,
  	"values" jsonb,
  	"error" varchar,
  	"state" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "billing_email_log_id" integer;
  CREATE UNIQUE INDEX "billing_email_log_key_idx" ON "billing_email_log" USING btree ("key");
  CREATE INDEX "billing_email_log_stripe_subscription_id_idx" ON "billing_email_log" USING btree ("stripe_subscription_id");
  CREATE INDEX "billing_email_log_updated_at_idx" ON "billing_email_log" USING btree ("updated_at");
  CREATE INDEX "billing_email_log_created_at_idx" ON "billing_email_log" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_billing_email_log_fk" FOREIGN KEY ("billing_email_log_id") REFERENCES "public"."billing_email_log"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_billing_email_log_id_idx" ON "payload_locked_documents_rels" USING btree ("billing_email_log_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "billing_email_log" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "billing_email_log" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_billing_email_log_fk";
  
  DELETE FROM "email_templates" WHERE "purpose" NOT IN ('contactAlert', 'contactConfirmation', 'verificationCode', 'billingCode');
  ALTER TABLE "email_templates" ALTER COLUMN "purpose" SET DATA TYPE text;
  DROP TYPE "public"."enum_email_templates_purpose";
  CREATE TYPE "public"."enum_email_templates_purpose" AS ENUM('contactAlert', 'contactConfirmation', 'verificationCode', 'billingCode');
  ALTER TABLE "email_templates" ALTER COLUMN "purpose" SET DATA TYPE "public"."enum_email_templates_purpose" USING "purpose"::"public"."enum_email_templates_purpose";
  DROP INDEX "payload_locked_documents_rels_billing_email_log_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "billing_email_log_id";
  DROP TYPE "public"."enum_billing_email_log_purpose";
  DROP TYPE "public"."enum_billing_email_log_status";`)
}
