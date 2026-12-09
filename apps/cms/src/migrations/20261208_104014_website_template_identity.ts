import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_pages" ADD COLUMN "template_path" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_template_path" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_pages" DROP COLUMN "template_path";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_template_path";`)
}
