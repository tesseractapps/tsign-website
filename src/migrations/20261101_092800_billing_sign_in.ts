import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_email_verifications_purpose" AS ENUM('signup', 'billing');
  ALTER TYPE "public"."enum_email_templates_purpose" ADD VALUE 'billingCode';
  ALTER TABLE "email_verifications" ADD COLUMN "purpose" "enum_email_verifications_purpose" DEFAULT 'signup' NOT NULL;
  CREATE INDEX "email_verifications_purpose_idx" ON "email_verifications" USING btree ("purpose");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Billing sign-in code templates can't exist without the value they use.
  await db.execute(sql`
   DELETE FROM "email_templates" WHERE "purpose" = 'billingCode';
  ALTER TABLE "email_templates" ALTER COLUMN "purpose" SET DATA TYPE text;
  DROP TYPE "public"."enum_email_templates_purpose";
  CREATE TYPE "public"."enum_email_templates_purpose" AS ENUM('contactAlert', 'contactConfirmation', 'verificationCode');
  ALTER TABLE "email_templates" ALTER COLUMN "purpose" SET DATA TYPE "public"."enum_email_templates_purpose" USING "purpose"::"public"."enum_email_templates_purpose";
  DROP INDEX "email_verifications_purpose_idx";
  ALTER TABLE "email_verifications" DROP COLUMN "purpose";
  DROP TYPE "public"."enum_email_verifications_purpose";`)
}
