import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page_blocks_trust_logos" ADD COLUMN "logo_id" integer;
  ALTER TABLE "home_page_blocks_trust_logos" ADD CONSTRAINT "home_page_blocks_trust_logos_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_page_blocks_trust_logos_logo_idx" ON "home_page_blocks_trust_logos" USING btree ("logo_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page_blocks_trust_logos" DROP CONSTRAINT "home_page_blocks_trust_logos_logo_id_media_id_fk";
  
  DROP INDEX "home_page_blocks_trust_logos_logo_idx";
  ALTER TABLE "home_page_blocks_trust_logos" DROP COLUMN "logo_id";`)
}
