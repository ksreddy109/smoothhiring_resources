import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_help_pages_space" AS ENUM('help', 'hrms', 'lms');
  CREATE TYPE "public"."enum_help_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__help_pages_v_version_space" AS ENUM('help', 'hrms', 'lms');
  CREATE TYPE "public"."enum__help_pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "help_pages" (
    "id" serial PRIMARY KEY NOT NULL,
    "route" varchar,
    "space" "enum_help_pages_space",
    "title" varchar,
    "is_group" boolean DEFAULT false,
    "parent_route" varchar,
    "order" numeric DEFAULT 0,
    "description" varchar,
    "seo_title" varchar,
    "seo_description" varchar,
    "source_published_at" timestamp(3) with time zone,
    "markdown" varchar,
    "redirect" varchar,
    "source_html" varchar,
    "source_markdown_s_h_a256" varchar,
    "source_response_s_h_a256" varchar,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "_status" "enum_help_pages_status" DEFAULT 'draft'
  );

  CREATE TABLE "_help_pages_v" (
    "id" serial PRIMARY KEY NOT NULL,
    "parent_id" integer,
    "version_route" varchar,
    "version_space" "enum__help_pages_v_version_space",
    "version_title" varchar,
    "version_is_group" boolean DEFAULT false,
    "version_parent_route" varchar,
    "version_order" numeric DEFAULT 0,
    "version_description" varchar,
    "version_seo_title" varchar,
    "version_seo_description" varchar,
    "version_source_published_at" timestamp(3) with time zone,
    "version_markdown" varchar,
    "version_redirect" varchar,
    "version_source_html" varchar,
    "version_source_markdown_s_h_a256" varchar,
    "version_source_response_s_h_a256" varchar,
    "version_updated_at" timestamp(3) with time zone,
    "version_created_at" timestamp(3) with time zone,
    "version__status" "enum__help_pages_v_version_status" DEFAULT 'draft',
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "latest" boolean
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "help_pages_id" integer;
  ALTER TABLE "_help_pages_v" ADD CONSTRAINT "_help_pages_v_parent_id_help_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."help_pages"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "help_pages_route_idx" ON "help_pages" USING btree ("route");
  CREATE INDEX "help_pages_updated_at_idx" ON "help_pages" USING btree ("updated_at");
  CREATE INDEX "help_pages_created_at_idx" ON "help_pages" USING btree ("created_at");
  CREATE INDEX "help_pages__status_idx" ON "help_pages" USING btree ("_status");
  CREATE INDEX "_help_pages_v_parent_idx" ON "_help_pages_v" USING btree ("parent_id");
  CREATE INDEX "_help_pages_v_version_version_route_idx" ON "_help_pages_v" USING btree ("version_route");
  CREATE INDEX "_help_pages_v_version_version_updated_at_idx" ON "_help_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_help_pages_v_version_version_created_at_idx" ON "_help_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_help_pages_v_version_version__status_idx" ON "_help_pages_v" USING btree ("version__status");
  CREATE INDEX "_help_pages_v_created_at_idx" ON "_help_pages_v" USING btree ("created_at");
  CREATE INDEX "_help_pages_v_updated_at_idx" ON "_help_pages_v" USING btree ("updated_at");
  CREATE INDEX "_help_pages_v_latest_idx" ON "_help_pages_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_help_pages_fk" FOREIGN KEY ("help_pages_id") REFERENCES "public"."help_pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_help_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("help_pages_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_help_pages_fk";
  ALTER TABLE "help_pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_help_pages_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "_help_pages_v";
  DROP TABLE "help_pages";

  DROP INDEX "payload_locked_documents_rels_help_pages_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "help_pages_id";
  DROP TYPE "public"."enum_help_pages_space";
  DROP TYPE "public"."enum_help_pages_status";
  DROP TYPE "public"."enum__help_pages_v_version_space";
  DROP TYPE "public"."enum__help_pages_v_version_status";`)
}
