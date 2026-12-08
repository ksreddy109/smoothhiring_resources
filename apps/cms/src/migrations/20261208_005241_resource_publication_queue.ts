import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_resource_publications_kind" AS ENUM('job', 'queue');
  CREATE TYPE "public"."enum_resource_publications_state" AS ENUM('idle', 'pending', 'building', 'releasing', 'completed', 'retry', 'attention', 'failed');
  CREATE TYPE "public"."enum_resource_publications_operation" AS ENUM('publish', 'unpublish', 'delete');
  CREATE TABLE "resource_publications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum_resource_publications_kind" NOT NULL,
  	"event_key" varchar NOT NULL,
  	"state" "enum_resource_publications_state" DEFAULT 'pending' NOT NULL,
  	"resource_id" varchar,
  	"operation" "enum_resource_publications_operation",
  	"resource_revision" varchar,
  	"published_path" varchar,
  	"previous_published_path" varchar,
  	"available_at" timestamp(3) with time zone,
  	"attempts" numeric DEFAULT 0,
  	"lease_hash" varchar,
  	"lease_owner" varchar,
  	"lease_expires_at" timestamp(3) with time zone,
  	"claimed_revision" numeric,
  	"completed_revision" numeric,
  	"build_id" varchar,
  	"build_intent" jsonb,
  	"release_key" varchar,
  	"receipt" jsonb,
  	"error_code" varchar,
  	"error_summary" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "resource_publications_id" integer;
  CREATE UNIQUE INDEX "resource_publications_event_key_idx" ON "resource_publications" USING btree ("event_key");
  CREATE INDEX "resource_publications_resource_id_idx" ON "resource_publications" USING btree ("resource_id");
  CREATE INDEX "resource_publications_updated_at_idx" ON "resource_publications" USING btree ("updated_at");
  CREATE INDEX "resource_publications_created_at_idx" ON "resource_publications" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_resource_publications_fk" FOREIGN KEY ("resource_publications_id") REFERENCES "public"."resource_publications"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_resource_publications_id_idx" ON "payload_locked_documents_rels" USING btree ("resource_publications_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "resource_publications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_resource_publications_fk";
  
  DROP INDEX "payload_locked_documents_rels_resource_publications_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "resource_publications_id";
  DROP TABLE "resource_publications";
  DROP TYPE "public"."enum_resource_publications_kind";
  DROP TYPE "public"."enum_resource_publications_state";
  DROP TYPE "public"."enum_resource_publications_operation";`)
}
