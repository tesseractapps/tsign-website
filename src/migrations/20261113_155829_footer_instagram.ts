import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_footer_socials_platform" ADD VALUE 'instagram';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "footer_socials" ALTER COLUMN "platform" SET DATA TYPE text;
  DROP TYPE "public"."enum_footer_socials_platform";
  CREATE TYPE "public"."enum_footer_socials_platform" AS ENUM('linkedin', 'x', 'youtube', 'facebook');
  ALTER TABLE "footer_socials" ALTER COLUMN "platform" SET DATA TYPE "public"."enum_footer_socials_platform" USING "platform"::"public"."enum_footer_socials_platform";`)
}
