import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "email_settings" ADD COLUMN "no_reply_notice" varchar DEFAULT 'This is an automatically generated email. Please do not reply to it.';
  ALTER TABLE "email_settings" ADD COLUMN "support_email" varchar DEFAULT 'support@tsignapp.com';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "email_settings" DROP COLUMN "no_reply_notice";
  ALTER TABLE "email_settings" DROP COLUMN "support_email";`)
}
