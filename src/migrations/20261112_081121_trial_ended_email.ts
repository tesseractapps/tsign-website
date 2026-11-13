import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_email_templates_purpose" ADD VALUE 'trialEnded' BEFORE 'subscriptionEnded';
  ALTER TYPE "public"."enum_billing_email_log_purpose" ADD VALUE 'trialEnded' BEFORE 'subscriptionEnded';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DELETE FROM "email_templates" WHERE "purpose" = 'trialEnded';
  DELETE FROM "billing_email_log" WHERE "purpose" = 'trialEnded';
  ALTER TABLE "email_templates" ALTER COLUMN "purpose" SET DATA TYPE text;
  DROP TYPE "public"."enum_email_templates_purpose";
  CREATE TYPE "public"."enum_email_templates_purpose" AS ENUM('contactAlert', 'contactConfirmation', 'verificationCode', 'billingCode', 'trialStarted', 'purchaseConfirmed', 'trialConverted', 'renewalPaid', 'paymentReceived', 'cancellationScheduled', 'cancellationUndone', 'subscriptionEnded', 'subscriptionPaused', 'subscriptionResumed');
  ALTER TABLE "email_templates" ALTER COLUMN "purpose" SET DATA TYPE "public"."enum_email_templates_purpose" USING "purpose"::"public"."enum_email_templates_purpose";
  ALTER TABLE "billing_email_log" ALTER COLUMN "purpose" SET DATA TYPE text;
  DROP TYPE "public"."enum_billing_email_log_purpose";
  CREATE TYPE "public"."enum_billing_email_log_purpose" AS ENUM('trialStarted', 'purchaseConfirmed', 'trialConverted', 'renewalPaid', 'paymentReceived', 'cancellationScheduled', 'cancellationUndone', 'subscriptionEnded', 'subscriptionPaused', 'subscriptionResumed', 'state');
  ALTER TABLE "billing_email_log" ALTER COLUMN "purpose" SET DATA TYPE "public"."enum_billing_email_log_purpose" USING "purpose"::"public"."enum_billing_email_log_purpose";`)
}
