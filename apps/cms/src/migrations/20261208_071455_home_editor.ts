import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_pages_slug" AS ENUM('home');
  CREATE TYPE "public"."enum_site_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__site_pages_v_version_slug" AS ENUM('home');
  CREATE TYPE "public"."enum__site_pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_website_page_publications_kind" AS ENUM('job', 'queue');
  CREATE TYPE "public"."enum_website_page_publications_state" AS ENUM('idle', 'pending', 'building', 'releasing', 'completed', 'retry', 'attention', 'failed');
  CREATE TYPE "public"."enum_website_page_publications_operation" AS ENUM('publish', 'unpublish', 'delete');
  CREATE TABLE "site_pages_hero_actions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_choice_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_choice_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_choice_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_choice_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_choice_items_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_choice_items_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_choice_items_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_choice_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar
  );
  
  CREATE TABLE "site_pages_sections_choice_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_hiring_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_hiring_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_hiring_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_hiring_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_hiring_items_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_hiring_items_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_hiring_items_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_hiring_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar
  );
  
  CREATE TABLE "site_pages_sections_hiring_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_hr_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_hr_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_hr_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_hr_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_hr_items_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_hr_items_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_hr_items_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_hr_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar
  );
  
  CREATE TABLE "site_pages_sections_hr_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_proof_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_proof_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_proof_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_proof_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_proof_items_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_proof_items_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_proof_items_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_proof_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar
  );
  
  CREATE TABLE "site_pages_sections_proof_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_setup_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_setup_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_setup_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_setup_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_setup_items_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_setup_items_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_setup_items_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_setup_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar
  );
  
  CREATE TABLE "site_pages_sections_setup_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_faq_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_faq_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_faq_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "site_pages_sections_faq_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_final_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_final_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_final_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_final_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_final_items_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_final_items_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_pages_sections_final_items_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages_sections_final_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar
  );
  
  CREATE TABLE "site_pages_sections_final_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "site_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"contract_version" varchar DEFAULT 'home.editor.v1',
  	"slug" "enum_site_pages_slug" DEFAULT 'home',
  	"path" varchar DEFAULT '/',
  	"title" varchar DEFAULT 'Home',
  	"hero_eyebrow" varchar,
  	"hero_mobile_eyebrow" varchar,
  	"hero_title" varchar,
  	"hero_description" varchar,
  	"hero_reach" varchar,
  	"logos_heading" varchar,
  	"sections_choice_title" varchar,
  	"sections_hiring_title" varchar,
  	"sections_hr_title" varchar,
  	"sections_proof_title" varchar,
  	"sections_setup_title" varchar,
  	"sections_faq_title" varchar,
  	"sections_final_title" varchar,
  	"tour_eyebrow" varchar,
  	"tour_title" varchar,
  	"tour_description" varchar,
  	"tour_button_label" varchar,
  	"tour_button_href" varchar,
  	"tour_demo_label" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_social_title" varchar,
  	"meta_social_description" varchar,
  	"meta_social_image_url" varchar,
  	"meta_social_image_alt" varchar,
  	"source_import" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_site_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_site_pages_v_version_hero_actions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_choice_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_choice_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_choice_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_choice_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_choice_items_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_choice_items_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_choice_items_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_choice_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_choice_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hiring_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hiring_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hiring_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hiring_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hiring_items_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hiring_items_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hiring_items_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hiring_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hiring_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hr_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hr_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hr_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hr_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hr_items_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hr_items_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hr_items_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hr_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_hr_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_proof_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_proof_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_proof_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_proof_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_proof_items_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_proof_items_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_proof_items_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_proof_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_proof_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_setup_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_setup_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_setup_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_setup_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_setup_items_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_setup_items_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_setup_items_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_setup_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_setup_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_faq_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_faq_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_faq_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_faq_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_final_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_final_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_final_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_final_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_final_items_body_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_final_items_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_final_items_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_final_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_sections_final_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_contract_version" varchar DEFAULT 'home.editor.v1',
  	"version_slug" "enum__site_pages_v_version_slug" DEFAULT 'home',
  	"version_path" varchar DEFAULT '/',
  	"version_title" varchar DEFAULT 'Home',
  	"version_hero_eyebrow" varchar,
  	"version_hero_mobile_eyebrow" varchar,
  	"version_hero_title" varchar,
  	"version_hero_description" varchar,
  	"version_hero_reach" varchar,
  	"version_logos_heading" varchar,
  	"version_sections_choice_title" varchar,
  	"version_sections_hiring_title" varchar,
  	"version_sections_hr_title" varchar,
  	"version_sections_proof_title" varchar,
  	"version_sections_setup_title" varchar,
  	"version_sections_faq_title" varchar,
  	"version_sections_final_title" varchar,
  	"version_tour_eyebrow" varchar,
  	"version_tour_title" varchar,
  	"version_tour_description" varchar,
  	"version_tour_button_label" varchar,
  	"version_tour_button_href" varchar,
  	"version_tour_demo_label" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_social_title" varchar,
  	"version_meta_social_description" varchar,
  	"version_meta_social_image_url" varchar,
  	"version_meta_social_image_alt" varchar,
  	"version_source_import" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__site_pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "website_page_publications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum_website_page_publications_kind" NOT NULL,
  	"event_key" varchar NOT NULL,
  	"state" "enum_website_page_publications_state" DEFAULT 'pending' NOT NULL,
  	"resource_id" varchar,
  	"operation" "enum_website_page_publications_operation",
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
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "site_pages_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "website_page_publications_id" integer;
  ALTER TABLE "site_pages_hero_actions" ADD CONSTRAINT "site_pages_hero_actions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_choice_intro_inline_links" ADD CONSTRAINT "site_pages_sections_choice_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_choice_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_choice_intro" ADD CONSTRAINT "site_pages_sections_choice_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_choice_body_inline_links" ADD CONSTRAINT "site_pages_sections_choice_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_choice_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_choice_body" ADD CONSTRAINT "site_pages_sections_choice_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_choice_items_body_inline_links" ADD CONSTRAINT "site_pages_sections_choice_items_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_choice_items_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_choice_items_body" ADD CONSTRAINT "site_pages_sections_choice_items_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_choice_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_choice_items_links" ADD CONSTRAINT "site_pages_sections_choice_items_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_choice_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_choice_items" ADD CONSTRAINT "site_pages_sections_choice_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_choice_links" ADD CONSTRAINT "site_pages_sections_choice_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hiring_intro_inline_links" ADD CONSTRAINT "site_pages_sections_hiring_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_hiring_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hiring_intro" ADD CONSTRAINT "site_pages_sections_hiring_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hiring_body_inline_links" ADD CONSTRAINT "site_pages_sections_hiring_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_hiring_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hiring_body" ADD CONSTRAINT "site_pages_sections_hiring_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hiring_items_body_inline_links" ADD CONSTRAINT "site_pages_sections_hiring_items_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_hiring_items_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hiring_items_body" ADD CONSTRAINT "site_pages_sections_hiring_items_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_hiring_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hiring_items_links" ADD CONSTRAINT "site_pages_sections_hiring_items_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_hiring_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hiring_items" ADD CONSTRAINT "site_pages_sections_hiring_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hiring_links" ADD CONSTRAINT "site_pages_sections_hiring_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hr_intro_inline_links" ADD CONSTRAINT "site_pages_sections_hr_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_hr_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hr_intro" ADD CONSTRAINT "site_pages_sections_hr_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hr_body_inline_links" ADD CONSTRAINT "site_pages_sections_hr_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_hr_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hr_body" ADD CONSTRAINT "site_pages_sections_hr_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hr_items_body_inline_links" ADD CONSTRAINT "site_pages_sections_hr_items_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_hr_items_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hr_items_body" ADD CONSTRAINT "site_pages_sections_hr_items_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_hr_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hr_items_links" ADD CONSTRAINT "site_pages_sections_hr_items_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_hr_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hr_items" ADD CONSTRAINT "site_pages_sections_hr_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_hr_links" ADD CONSTRAINT "site_pages_sections_hr_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_proof_intro_inline_links" ADD CONSTRAINT "site_pages_sections_proof_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_proof_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_proof_intro" ADD CONSTRAINT "site_pages_sections_proof_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_proof_body_inline_links" ADD CONSTRAINT "site_pages_sections_proof_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_proof_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_proof_body" ADD CONSTRAINT "site_pages_sections_proof_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_proof_items_body_inline_links" ADD CONSTRAINT "site_pages_sections_proof_items_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_proof_items_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_proof_items_body" ADD CONSTRAINT "site_pages_sections_proof_items_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_proof_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_proof_items_links" ADD CONSTRAINT "site_pages_sections_proof_items_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_proof_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_proof_items" ADD CONSTRAINT "site_pages_sections_proof_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_proof_links" ADD CONSTRAINT "site_pages_sections_proof_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_setup_intro_inline_links" ADD CONSTRAINT "site_pages_sections_setup_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_setup_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_setup_intro" ADD CONSTRAINT "site_pages_sections_setup_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_setup_body_inline_links" ADD CONSTRAINT "site_pages_sections_setup_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_setup_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_setup_body" ADD CONSTRAINT "site_pages_sections_setup_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_setup_items_body_inline_links" ADD CONSTRAINT "site_pages_sections_setup_items_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_setup_items_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_setup_items_body" ADD CONSTRAINT "site_pages_sections_setup_items_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_setup_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_setup_items_links" ADD CONSTRAINT "site_pages_sections_setup_items_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_setup_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_setup_items" ADD CONSTRAINT "site_pages_sections_setup_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_setup_links" ADD CONSTRAINT "site_pages_sections_setup_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_faq_intro_inline_links" ADD CONSTRAINT "site_pages_sections_faq_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_faq_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_faq_intro" ADD CONSTRAINT "site_pages_sections_faq_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_faq_questions" ADD CONSTRAINT "site_pages_sections_faq_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_faq_links" ADD CONSTRAINT "site_pages_sections_faq_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_final_intro_inline_links" ADD CONSTRAINT "site_pages_sections_final_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_final_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_final_intro" ADD CONSTRAINT "site_pages_sections_final_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_final_body_inline_links" ADD CONSTRAINT "site_pages_sections_final_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_final_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_final_body" ADD CONSTRAINT "site_pages_sections_final_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_final_items_body_inline_links" ADD CONSTRAINT "site_pages_sections_final_items_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_final_items_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_final_items_body" ADD CONSTRAINT "site_pages_sections_final_items_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_final_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_final_items_links" ADD CONSTRAINT "site_pages_sections_final_items_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_sections_final_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_final_items" ADD CONSTRAINT "site_pages_sections_final_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_sections_final_links" ADD CONSTRAINT "site_pages_sections_final_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_hero_actions" ADD CONSTRAINT "_site_pages_v_version_hero_actions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_choice_intro_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_choice_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_choice_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_choice_intro" ADD CONSTRAINT "_site_pages_v_version_sections_choice_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_choice_body_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_choice_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_choice_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_choice_body" ADD CONSTRAINT "_site_pages_v_version_sections_choice_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_choice_items_body_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_choice_items_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_choice_items_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_choice_items_body" ADD CONSTRAINT "_site_pages_v_version_sections_choice_items_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_choice_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_choice_items_links" ADD CONSTRAINT "_site_pages_v_version_sections_choice_items_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_choice_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_choice_items" ADD CONSTRAINT "_site_pages_v_version_sections_choice_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_choice_links" ADD CONSTRAINT "_site_pages_v_version_sections_choice_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hiring_intro_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_hiring_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_hiring_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hiring_intro" ADD CONSTRAINT "_site_pages_v_version_sections_hiring_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hiring_body_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_hiring_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_hiring_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hiring_body" ADD CONSTRAINT "_site_pages_v_version_sections_hiring_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hiring_items_body_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_hiring_items_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_hiring_items_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hiring_items_body" ADD CONSTRAINT "_site_pages_v_version_sections_hiring_items_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_hiring_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hiring_items_links" ADD CONSTRAINT "_site_pages_v_version_sections_hiring_items_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_hiring_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hiring_items" ADD CONSTRAINT "_site_pages_v_version_sections_hiring_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hiring_links" ADD CONSTRAINT "_site_pages_v_version_sections_hiring_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hr_intro_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_hr_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_hr_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hr_intro" ADD CONSTRAINT "_site_pages_v_version_sections_hr_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hr_body_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_hr_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_hr_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hr_body" ADD CONSTRAINT "_site_pages_v_version_sections_hr_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hr_items_body_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_hr_items_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_hr_items_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hr_items_body" ADD CONSTRAINT "_site_pages_v_version_sections_hr_items_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_hr_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hr_items_links" ADD CONSTRAINT "_site_pages_v_version_sections_hr_items_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_hr_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hr_items" ADD CONSTRAINT "_site_pages_v_version_sections_hr_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_hr_links" ADD CONSTRAINT "_site_pages_v_version_sections_hr_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_proof_intro_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_proof_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_proof_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_proof_intro" ADD CONSTRAINT "_site_pages_v_version_sections_proof_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_proof_body_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_proof_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_proof_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_proof_body" ADD CONSTRAINT "_site_pages_v_version_sections_proof_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_proof_items_body_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_proof_items_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_proof_items_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_proof_items_body" ADD CONSTRAINT "_site_pages_v_version_sections_proof_items_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_proof_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_proof_items_links" ADD CONSTRAINT "_site_pages_v_version_sections_proof_items_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_proof_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_proof_items" ADD CONSTRAINT "_site_pages_v_version_sections_proof_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_proof_links" ADD CONSTRAINT "_site_pages_v_version_sections_proof_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_setup_intro_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_setup_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_setup_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_setup_intro" ADD CONSTRAINT "_site_pages_v_version_sections_setup_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_setup_body_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_setup_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_setup_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_setup_body" ADD CONSTRAINT "_site_pages_v_version_sections_setup_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_setup_items_body_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_setup_items_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_setup_items_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_setup_items_body" ADD CONSTRAINT "_site_pages_v_version_sections_setup_items_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_setup_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_setup_items_links" ADD CONSTRAINT "_site_pages_v_version_sections_setup_items_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_setup_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_setup_items" ADD CONSTRAINT "_site_pages_v_version_sections_setup_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_setup_links" ADD CONSTRAINT "_site_pages_v_version_sections_setup_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_faq_intro_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_faq_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_faq_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_faq_intro" ADD CONSTRAINT "_site_pages_v_version_sections_faq_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_faq_questions" ADD CONSTRAINT "_site_pages_v_version_sections_faq_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_faq_links" ADD CONSTRAINT "_site_pages_v_version_sections_faq_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_final_intro_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_final_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_final_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_final_intro" ADD CONSTRAINT "_site_pages_v_version_sections_final_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_final_body_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_final_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_final_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_final_body" ADD CONSTRAINT "_site_pages_v_version_sections_final_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_final_items_body_inline_links" ADD CONSTRAINT "_site_pages_v_version_sections_final_items_body_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_final_items_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_final_items_body" ADD CONSTRAINT "_site_pages_v_version_sections_final_items_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_final_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_final_items_links" ADD CONSTRAINT "_site_pages_v_version_sections_final_items_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v_version_sections_final_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_final_items" ADD CONSTRAINT "_site_pages_v_version_sections_final_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_sections_final_links" ADD CONSTRAINT "_site_pages_v_version_sections_final_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_parent_id_site_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_pages"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_pages_hero_actions_order_idx" ON "site_pages_hero_actions" USING btree ("_order");
  CREATE INDEX "site_pages_hero_actions_parent_id_idx" ON "site_pages_hero_actions" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_choice_intro_inline_links_order_idx" ON "site_pages_sections_choice_intro_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_choice_intro_inline_links_parent_id_idx" ON "site_pages_sections_choice_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_choice_intro_order_idx" ON "site_pages_sections_choice_intro" USING btree ("_order");
  CREATE INDEX "site_pages_sections_choice_intro_parent_id_idx" ON "site_pages_sections_choice_intro" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_choice_body_inline_links_order_idx" ON "site_pages_sections_choice_body_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_choice_body_inline_links_parent_id_idx" ON "site_pages_sections_choice_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_choice_body_order_idx" ON "site_pages_sections_choice_body" USING btree ("_order");
  CREATE INDEX "site_pages_sections_choice_body_parent_id_idx" ON "site_pages_sections_choice_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_choice_items_body_inline_links_order_idx" ON "site_pages_sections_choice_items_body_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_choice_items_body_inline_links_parent_id_idx" ON "site_pages_sections_choice_items_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_choice_items_body_order_idx" ON "site_pages_sections_choice_items_body" USING btree ("_order");
  CREATE INDEX "site_pages_sections_choice_items_body_parent_id_idx" ON "site_pages_sections_choice_items_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_choice_items_links_order_idx" ON "site_pages_sections_choice_items_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_choice_items_links_parent_id_idx" ON "site_pages_sections_choice_items_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_choice_items_order_idx" ON "site_pages_sections_choice_items" USING btree ("_order");
  CREATE INDEX "site_pages_sections_choice_items_parent_id_idx" ON "site_pages_sections_choice_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_choice_links_order_idx" ON "site_pages_sections_choice_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_choice_links_parent_id_idx" ON "site_pages_sections_choice_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hiring_intro_inline_links_order_idx" ON "site_pages_sections_hiring_intro_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hiring_intro_inline_links_parent_id_idx" ON "site_pages_sections_hiring_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hiring_intro_order_idx" ON "site_pages_sections_hiring_intro" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hiring_intro_parent_id_idx" ON "site_pages_sections_hiring_intro" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hiring_body_inline_links_order_idx" ON "site_pages_sections_hiring_body_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hiring_body_inline_links_parent_id_idx" ON "site_pages_sections_hiring_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hiring_body_order_idx" ON "site_pages_sections_hiring_body" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hiring_body_parent_id_idx" ON "site_pages_sections_hiring_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hiring_items_body_inline_links_order_idx" ON "site_pages_sections_hiring_items_body_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hiring_items_body_inline_links_parent_id_idx" ON "site_pages_sections_hiring_items_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hiring_items_body_order_idx" ON "site_pages_sections_hiring_items_body" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hiring_items_body_parent_id_idx" ON "site_pages_sections_hiring_items_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hiring_items_links_order_idx" ON "site_pages_sections_hiring_items_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hiring_items_links_parent_id_idx" ON "site_pages_sections_hiring_items_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hiring_items_order_idx" ON "site_pages_sections_hiring_items" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hiring_items_parent_id_idx" ON "site_pages_sections_hiring_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hiring_links_order_idx" ON "site_pages_sections_hiring_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hiring_links_parent_id_idx" ON "site_pages_sections_hiring_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hr_intro_inline_links_order_idx" ON "site_pages_sections_hr_intro_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hr_intro_inline_links_parent_id_idx" ON "site_pages_sections_hr_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hr_intro_order_idx" ON "site_pages_sections_hr_intro" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hr_intro_parent_id_idx" ON "site_pages_sections_hr_intro" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hr_body_inline_links_order_idx" ON "site_pages_sections_hr_body_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hr_body_inline_links_parent_id_idx" ON "site_pages_sections_hr_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hr_body_order_idx" ON "site_pages_sections_hr_body" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hr_body_parent_id_idx" ON "site_pages_sections_hr_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hr_items_body_inline_links_order_idx" ON "site_pages_sections_hr_items_body_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hr_items_body_inline_links_parent_id_idx" ON "site_pages_sections_hr_items_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hr_items_body_order_idx" ON "site_pages_sections_hr_items_body" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hr_items_body_parent_id_idx" ON "site_pages_sections_hr_items_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hr_items_links_order_idx" ON "site_pages_sections_hr_items_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hr_items_links_parent_id_idx" ON "site_pages_sections_hr_items_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hr_items_order_idx" ON "site_pages_sections_hr_items" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hr_items_parent_id_idx" ON "site_pages_sections_hr_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_hr_links_order_idx" ON "site_pages_sections_hr_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_hr_links_parent_id_idx" ON "site_pages_sections_hr_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_proof_intro_inline_links_order_idx" ON "site_pages_sections_proof_intro_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_proof_intro_inline_links_parent_id_idx" ON "site_pages_sections_proof_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_proof_intro_order_idx" ON "site_pages_sections_proof_intro" USING btree ("_order");
  CREATE INDEX "site_pages_sections_proof_intro_parent_id_idx" ON "site_pages_sections_proof_intro" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_proof_body_inline_links_order_idx" ON "site_pages_sections_proof_body_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_proof_body_inline_links_parent_id_idx" ON "site_pages_sections_proof_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_proof_body_order_idx" ON "site_pages_sections_proof_body" USING btree ("_order");
  CREATE INDEX "site_pages_sections_proof_body_parent_id_idx" ON "site_pages_sections_proof_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_proof_items_body_inline_links_order_idx" ON "site_pages_sections_proof_items_body_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_proof_items_body_inline_links_parent_id_idx" ON "site_pages_sections_proof_items_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_proof_items_body_order_idx" ON "site_pages_sections_proof_items_body" USING btree ("_order");
  CREATE INDEX "site_pages_sections_proof_items_body_parent_id_idx" ON "site_pages_sections_proof_items_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_proof_items_links_order_idx" ON "site_pages_sections_proof_items_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_proof_items_links_parent_id_idx" ON "site_pages_sections_proof_items_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_proof_items_order_idx" ON "site_pages_sections_proof_items" USING btree ("_order");
  CREATE INDEX "site_pages_sections_proof_items_parent_id_idx" ON "site_pages_sections_proof_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_proof_links_order_idx" ON "site_pages_sections_proof_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_proof_links_parent_id_idx" ON "site_pages_sections_proof_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_setup_intro_inline_links_order_idx" ON "site_pages_sections_setup_intro_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_setup_intro_inline_links_parent_id_idx" ON "site_pages_sections_setup_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_setup_intro_order_idx" ON "site_pages_sections_setup_intro" USING btree ("_order");
  CREATE INDEX "site_pages_sections_setup_intro_parent_id_idx" ON "site_pages_sections_setup_intro" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_setup_body_inline_links_order_idx" ON "site_pages_sections_setup_body_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_setup_body_inline_links_parent_id_idx" ON "site_pages_sections_setup_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_setup_body_order_idx" ON "site_pages_sections_setup_body" USING btree ("_order");
  CREATE INDEX "site_pages_sections_setup_body_parent_id_idx" ON "site_pages_sections_setup_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_setup_items_body_inline_links_order_idx" ON "site_pages_sections_setup_items_body_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_setup_items_body_inline_links_parent_id_idx" ON "site_pages_sections_setup_items_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_setup_items_body_order_idx" ON "site_pages_sections_setup_items_body" USING btree ("_order");
  CREATE INDEX "site_pages_sections_setup_items_body_parent_id_idx" ON "site_pages_sections_setup_items_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_setup_items_links_order_idx" ON "site_pages_sections_setup_items_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_setup_items_links_parent_id_idx" ON "site_pages_sections_setup_items_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_setup_items_order_idx" ON "site_pages_sections_setup_items" USING btree ("_order");
  CREATE INDEX "site_pages_sections_setup_items_parent_id_idx" ON "site_pages_sections_setup_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_setup_links_order_idx" ON "site_pages_sections_setup_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_setup_links_parent_id_idx" ON "site_pages_sections_setup_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_faq_intro_inline_links_order_idx" ON "site_pages_sections_faq_intro_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_faq_intro_inline_links_parent_id_idx" ON "site_pages_sections_faq_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_faq_intro_order_idx" ON "site_pages_sections_faq_intro" USING btree ("_order");
  CREATE INDEX "site_pages_sections_faq_intro_parent_id_idx" ON "site_pages_sections_faq_intro" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_faq_questions_order_idx" ON "site_pages_sections_faq_questions" USING btree ("_order");
  CREATE INDEX "site_pages_sections_faq_questions_parent_id_idx" ON "site_pages_sections_faq_questions" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_faq_links_order_idx" ON "site_pages_sections_faq_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_faq_links_parent_id_idx" ON "site_pages_sections_faq_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_final_intro_inline_links_order_idx" ON "site_pages_sections_final_intro_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_final_intro_inline_links_parent_id_idx" ON "site_pages_sections_final_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_final_intro_order_idx" ON "site_pages_sections_final_intro" USING btree ("_order");
  CREATE INDEX "site_pages_sections_final_intro_parent_id_idx" ON "site_pages_sections_final_intro" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_final_body_inline_links_order_idx" ON "site_pages_sections_final_body_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_final_body_inline_links_parent_id_idx" ON "site_pages_sections_final_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_final_body_order_idx" ON "site_pages_sections_final_body" USING btree ("_order");
  CREATE INDEX "site_pages_sections_final_body_parent_id_idx" ON "site_pages_sections_final_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_final_items_body_inline_links_order_idx" ON "site_pages_sections_final_items_body_inline_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_final_items_body_inline_links_parent_id_idx" ON "site_pages_sections_final_items_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_final_items_body_order_idx" ON "site_pages_sections_final_items_body" USING btree ("_order");
  CREATE INDEX "site_pages_sections_final_items_body_parent_id_idx" ON "site_pages_sections_final_items_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_final_items_links_order_idx" ON "site_pages_sections_final_items_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_final_items_links_parent_id_idx" ON "site_pages_sections_final_items_links" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_final_items_order_idx" ON "site_pages_sections_final_items" USING btree ("_order");
  CREATE INDEX "site_pages_sections_final_items_parent_id_idx" ON "site_pages_sections_final_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_sections_final_links_order_idx" ON "site_pages_sections_final_links" USING btree ("_order");
  CREATE INDEX "site_pages_sections_final_links_parent_id_idx" ON "site_pages_sections_final_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_pages_slug_idx" ON "site_pages" USING btree ("slug");
  CREATE INDEX "site_pages_updated_at_idx" ON "site_pages" USING btree ("updated_at");
  CREATE INDEX "site_pages_created_at_idx" ON "site_pages" USING btree ("created_at");
  CREATE INDEX "site_pages__status_idx" ON "site_pages" USING btree ("_status");
  CREATE INDEX "_site_pages_v_version_hero_actions_order_idx" ON "_site_pages_v_version_hero_actions" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_hero_actions_parent_id_idx" ON "_site_pages_v_version_hero_actions" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_choice_intro_inline_links_order_idx" ON "_site_pages_v_version_sections_choice_intro_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_choice_intro_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_choice_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_choice_intro_order_idx" ON "_site_pages_v_version_sections_choice_intro" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_choice_intro_parent_id_idx" ON "_site_pages_v_version_sections_choice_intro" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_choice_body_inline_links_order_idx" ON "_site_pages_v_version_sections_choice_body_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_choice_body_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_choice_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_choice_body_order_idx" ON "_site_pages_v_version_sections_choice_body" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_choice_body_parent_id_idx" ON "_site_pages_v_version_sections_choice_body" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_choice_items_body_inline_links_order_idx" ON "_site_pages_v_version_sections_choice_items_body_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_choice_items_body_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_choice_items_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_choice_items_body_order_idx" ON "_site_pages_v_version_sections_choice_items_body" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_choice_items_body_parent_id_idx" ON "_site_pages_v_version_sections_choice_items_body" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_choice_items_links_order_idx" ON "_site_pages_v_version_sections_choice_items_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_choice_items_links_parent_id_idx" ON "_site_pages_v_version_sections_choice_items_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_choice_items_order_idx" ON "_site_pages_v_version_sections_choice_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_choice_items_parent_id_idx" ON "_site_pages_v_version_sections_choice_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_choice_links_order_idx" ON "_site_pages_v_version_sections_choice_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_choice_links_parent_id_idx" ON "_site_pages_v_version_sections_choice_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hiring_intro_inline_links_order_idx" ON "_site_pages_v_version_sections_hiring_intro_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hiring_intro_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_hiring_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hiring_intro_order_idx" ON "_site_pages_v_version_sections_hiring_intro" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hiring_intro_parent_id_idx" ON "_site_pages_v_version_sections_hiring_intro" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hiring_body_inline_links_order_idx" ON "_site_pages_v_version_sections_hiring_body_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hiring_body_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_hiring_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hiring_body_order_idx" ON "_site_pages_v_version_sections_hiring_body" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hiring_body_parent_id_idx" ON "_site_pages_v_version_sections_hiring_body" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hiring_items_body_inline_links_order_idx" ON "_site_pages_v_version_sections_hiring_items_body_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hiring_items_body_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_hiring_items_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hiring_items_body_order_idx" ON "_site_pages_v_version_sections_hiring_items_body" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hiring_items_body_parent_id_idx" ON "_site_pages_v_version_sections_hiring_items_body" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hiring_items_links_order_idx" ON "_site_pages_v_version_sections_hiring_items_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hiring_items_links_parent_id_idx" ON "_site_pages_v_version_sections_hiring_items_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hiring_items_order_idx" ON "_site_pages_v_version_sections_hiring_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hiring_items_parent_id_idx" ON "_site_pages_v_version_sections_hiring_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hiring_links_order_idx" ON "_site_pages_v_version_sections_hiring_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hiring_links_parent_id_idx" ON "_site_pages_v_version_sections_hiring_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hr_intro_inline_links_order_idx" ON "_site_pages_v_version_sections_hr_intro_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hr_intro_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_hr_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hr_intro_order_idx" ON "_site_pages_v_version_sections_hr_intro" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hr_intro_parent_id_idx" ON "_site_pages_v_version_sections_hr_intro" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hr_body_inline_links_order_idx" ON "_site_pages_v_version_sections_hr_body_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hr_body_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_hr_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hr_body_order_idx" ON "_site_pages_v_version_sections_hr_body" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hr_body_parent_id_idx" ON "_site_pages_v_version_sections_hr_body" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hr_items_body_inline_links_order_idx" ON "_site_pages_v_version_sections_hr_items_body_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hr_items_body_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_hr_items_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hr_items_body_order_idx" ON "_site_pages_v_version_sections_hr_items_body" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hr_items_body_parent_id_idx" ON "_site_pages_v_version_sections_hr_items_body" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hr_items_links_order_idx" ON "_site_pages_v_version_sections_hr_items_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hr_items_links_parent_id_idx" ON "_site_pages_v_version_sections_hr_items_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hr_items_order_idx" ON "_site_pages_v_version_sections_hr_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hr_items_parent_id_idx" ON "_site_pages_v_version_sections_hr_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_hr_links_order_idx" ON "_site_pages_v_version_sections_hr_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_hr_links_parent_id_idx" ON "_site_pages_v_version_sections_hr_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_proof_intro_inline_links_order_idx" ON "_site_pages_v_version_sections_proof_intro_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_proof_intro_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_proof_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_proof_intro_order_idx" ON "_site_pages_v_version_sections_proof_intro" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_proof_intro_parent_id_idx" ON "_site_pages_v_version_sections_proof_intro" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_proof_body_inline_links_order_idx" ON "_site_pages_v_version_sections_proof_body_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_proof_body_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_proof_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_proof_body_order_idx" ON "_site_pages_v_version_sections_proof_body" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_proof_body_parent_id_idx" ON "_site_pages_v_version_sections_proof_body" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_proof_items_body_inline_links_order_idx" ON "_site_pages_v_version_sections_proof_items_body_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_proof_items_body_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_proof_items_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_proof_items_body_order_idx" ON "_site_pages_v_version_sections_proof_items_body" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_proof_items_body_parent_id_idx" ON "_site_pages_v_version_sections_proof_items_body" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_proof_items_links_order_idx" ON "_site_pages_v_version_sections_proof_items_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_proof_items_links_parent_id_idx" ON "_site_pages_v_version_sections_proof_items_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_proof_items_order_idx" ON "_site_pages_v_version_sections_proof_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_proof_items_parent_id_idx" ON "_site_pages_v_version_sections_proof_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_proof_links_order_idx" ON "_site_pages_v_version_sections_proof_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_proof_links_parent_id_idx" ON "_site_pages_v_version_sections_proof_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_setup_intro_inline_links_order_idx" ON "_site_pages_v_version_sections_setup_intro_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_setup_intro_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_setup_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_setup_intro_order_idx" ON "_site_pages_v_version_sections_setup_intro" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_setup_intro_parent_id_idx" ON "_site_pages_v_version_sections_setup_intro" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_setup_body_inline_links_order_idx" ON "_site_pages_v_version_sections_setup_body_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_setup_body_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_setup_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_setup_body_order_idx" ON "_site_pages_v_version_sections_setup_body" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_setup_body_parent_id_idx" ON "_site_pages_v_version_sections_setup_body" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_setup_items_body_inline_links_order_idx" ON "_site_pages_v_version_sections_setup_items_body_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_setup_items_body_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_setup_items_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_setup_items_body_order_idx" ON "_site_pages_v_version_sections_setup_items_body" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_setup_items_body_parent_id_idx" ON "_site_pages_v_version_sections_setup_items_body" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_setup_items_links_order_idx" ON "_site_pages_v_version_sections_setup_items_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_setup_items_links_parent_id_idx" ON "_site_pages_v_version_sections_setup_items_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_setup_items_order_idx" ON "_site_pages_v_version_sections_setup_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_setup_items_parent_id_idx" ON "_site_pages_v_version_sections_setup_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_setup_links_order_idx" ON "_site_pages_v_version_sections_setup_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_setup_links_parent_id_idx" ON "_site_pages_v_version_sections_setup_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_faq_intro_inline_links_order_idx" ON "_site_pages_v_version_sections_faq_intro_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_faq_intro_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_faq_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_faq_intro_order_idx" ON "_site_pages_v_version_sections_faq_intro" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_faq_intro_parent_id_idx" ON "_site_pages_v_version_sections_faq_intro" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_faq_questions_order_idx" ON "_site_pages_v_version_sections_faq_questions" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_faq_questions_parent_id_idx" ON "_site_pages_v_version_sections_faq_questions" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_faq_links_order_idx" ON "_site_pages_v_version_sections_faq_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_faq_links_parent_id_idx" ON "_site_pages_v_version_sections_faq_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_final_intro_inline_links_order_idx" ON "_site_pages_v_version_sections_final_intro_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_final_intro_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_final_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_final_intro_order_idx" ON "_site_pages_v_version_sections_final_intro" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_final_intro_parent_id_idx" ON "_site_pages_v_version_sections_final_intro" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_final_body_inline_links_order_idx" ON "_site_pages_v_version_sections_final_body_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_final_body_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_final_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_final_body_order_idx" ON "_site_pages_v_version_sections_final_body" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_final_body_parent_id_idx" ON "_site_pages_v_version_sections_final_body" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_final_items_body_inline_links_order_idx" ON "_site_pages_v_version_sections_final_items_body_inline_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_final_items_body_inline_links_parent_id_idx" ON "_site_pages_v_version_sections_final_items_body_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_final_items_body_order_idx" ON "_site_pages_v_version_sections_final_items_body" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_final_items_body_parent_id_idx" ON "_site_pages_v_version_sections_final_items_body" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_final_items_links_order_idx" ON "_site_pages_v_version_sections_final_items_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_final_items_links_parent_id_idx" ON "_site_pages_v_version_sections_final_items_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_final_items_order_idx" ON "_site_pages_v_version_sections_final_items" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_final_items_parent_id_idx" ON "_site_pages_v_version_sections_final_items" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_sections_final_links_order_idx" ON "_site_pages_v_version_sections_final_links" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_sections_final_links_parent_id_idx" ON "_site_pages_v_version_sections_final_links" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_parent_idx" ON "_site_pages_v" USING btree ("parent_id");
  CREATE INDEX "_site_pages_v_version_version_slug_idx" ON "_site_pages_v" USING btree ("version_slug");
  CREATE INDEX "_site_pages_v_version_version_updated_at_idx" ON "_site_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_site_pages_v_version_version_created_at_idx" ON "_site_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_site_pages_v_version_version__status_idx" ON "_site_pages_v" USING btree ("version__status");
  CREATE INDEX "_site_pages_v_created_at_idx" ON "_site_pages_v" USING btree ("created_at");
  CREATE INDEX "_site_pages_v_updated_at_idx" ON "_site_pages_v" USING btree ("updated_at");
  CREATE INDEX "_site_pages_v_latest_idx" ON "_site_pages_v" USING btree ("latest");
  CREATE UNIQUE INDEX "website_page_publications_event_key_idx" ON "website_page_publications" USING btree ("event_key");
  CREATE INDEX "website_page_publications_resource_id_idx" ON "website_page_publications" USING btree ("resource_id");
  CREATE INDEX "website_page_publications_updated_at_idx" ON "website_page_publications" USING btree ("updated_at");
  CREATE INDEX "website_page_publications_created_at_idx" ON "website_page_publications" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_website_pages_fk" FOREIGN KEY ("site_pages_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_website_page_publications_fk" FOREIGN KEY ("website_page_publications_id") REFERENCES "public"."website_page_publications"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_site_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("site_pages_id");
  CREATE INDEX "payload_locked_documents_rels_website_page_publications__idx" ON "payload_locked_documents_rels" USING btree ("website_page_publications_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_pages_hero_actions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_choice_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_choice_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_choice_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_choice_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_choice_items_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_choice_items_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_choice_items_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_choice_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_choice_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hiring_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hiring_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hiring_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hiring_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hiring_items_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hiring_items_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hiring_items_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hiring_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hiring_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hr_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hr_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hr_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hr_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hr_items_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hr_items_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hr_items_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hr_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_hr_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_proof_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_proof_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_proof_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_proof_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_proof_items_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_proof_items_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_proof_items_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_proof_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_proof_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_setup_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_setup_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_setup_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_setup_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_setup_items_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_setup_items_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_setup_items_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_setup_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_setup_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_faq_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_faq_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_faq_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_faq_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_final_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_final_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_final_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_final_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_final_items_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_final_items_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_final_items_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_final_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_sections_final_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_hero_actions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_choice_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_choice_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_choice_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_choice_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_choice_items_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_choice_items_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_choice_items_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_choice_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_choice_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hiring_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hiring_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hiring_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hiring_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hiring_items_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hiring_items_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hiring_items_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hiring_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hiring_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hr_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hr_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hr_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hr_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hr_items_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hr_items_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hr_items_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hr_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_hr_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_proof_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_proof_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_proof_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_proof_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_proof_items_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_proof_items_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_proof_items_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_proof_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_proof_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_setup_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_setup_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_setup_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_setup_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_setup_items_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_setup_items_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_setup_items_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_setup_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_setup_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_faq_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_faq_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_faq_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_faq_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_final_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_final_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_final_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_final_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_final_items_body_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_final_items_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_final_items_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_final_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_sections_final_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "website_page_publications" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_pages_hero_actions" CASCADE;
  DROP TABLE "site_pages_sections_choice_intro_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_choice_intro" CASCADE;
  DROP TABLE "site_pages_sections_choice_body_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_choice_body" CASCADE;
  DROP TABLE "site_pages_sections_choice_items_body_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_choice_items_body" CASCADE;
  DROP TABLE "site_pages_sections_choice_items_links" CASCADE;
  DROP TABLE "site_pages_sections_choice_items" CASCADE;
  DROP TABLE "site_pages_sections_choice_links" CASCADE;
  DROP TABLE "site_pages_sections_hiring_intro_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_hiring_intro" CASCADE;
  DROP TABLE "site_pages_sections_hiring_body_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_hiring_body" CASCADE;
  DROP TABLE "site_pages_sections_hiring_items_body_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_hiring_items_body" CASCADE;
  DROP TABLE "site_pages_sections_hiring_items_links" CASCADE;
  DROP TABLE "site_pages_sections_hiring_items" CASCADE;
  DROP TABLE "site_pages_sections_hiring_links" CASCADE;
  DROP TABLE "site_pages_sections_hr_intro_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_hr_intro" CASCADE;
  DROP TABLE "site_pages_sections_hr_body_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_hr_body" CASCADE;
  DROP TABLE "site_pages_sections_hr_items_body_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_hr_items_body" CASCADE;
  DROP TABLE "site_pages_sections_hr_items_links" CASCADE;
  DROP TABLE "site_pages_sections_hr_items" CASCADE;
  DROP TABLE "site_pages_sections_hr_links" CASCADE;
  DROP TABLE "site_pages_sections_proof_intro_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_proof_intro" CASCADE;
  DROP TABLE "site_pages_sections_proof_body_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_proof_body" CASCADE;
  DROP TABLE "site_pages_sections_proof_items_body_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_proof_items_body" CASCADE;
  DROP TABLE "site_pages_sections_proof_items_links" CASCADE;
  DROP TABLE "site_pages_sections_proof_items" CASCADE;
  DROP TABLE "site_pages_sections_proof_links" CASCADE;
  DROP TABLE "site_pages_sections_setup_intro_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_setup_intro" CASCADE;
  DROP TABLE "site_pages_sections_setup_body_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_setup_body" CASCADE;
  DROP TABLE "site_pages_sections_setup_items_body_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_setup_items_body" CASCADE;
  DROP TABLE "site_pages_sections_setup_items_links" CASCADE;
  DROP TABLE "site_pages_sections_setup_items" CASCADE;
  DROP TABLE "site_pages_sections_setup_links" CASCADE;
  DROP TABLE "site_pages_sections_faq_intro_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_faq_intro" CASCADE;
  DROP TABLE "site_pages_sections_faq_questions" CASCADE;
  DROP TABLE "site_pages_sections_faq_links" CASCADE;
  DROP TABLE "site_pages_sections_final_intro_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_final_intro" CASCADE;
  DROP TABLE "site_pages_sections_final_body_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_final_body" CASCADE;
  DROP TABLE "site_pages_sections_final_items_body_inline_links" CASCADE;
  DROP TABLE "site_pages_sections_final_items_body" CASCADE;
  DROP TABLE "site_pages_sections_final_items_links" CASCADE;
  DROP TABLE "site_pages_sections_final_items" CASCADE;
  DROP TABLE "site_pages_sections_final_links" CASCADE;
  DROP TABLE "site_pages" CASCADE;
  DROP TABLE "_site_pages_v_version_hero_actions" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_choice_intro_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_choice_intro" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_choice_body_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_choice_body" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_choice_items_body_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_choice_items_body" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_choice_items_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_choice_items" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_choice_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hiring_intro_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hiring_intro" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hiring_body_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hiring_body" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hiring_items_body_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hiring_items_body" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hiring_items_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hiring_items" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hiring_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hr_intro_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hr_intro" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hr_body_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hr_body" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hr_items_body_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hr_items_body" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hr_items_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hr_items" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_hr_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_proof_intro_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_proof_intro" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_proof_body_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_proof_body" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_proof_items_body_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_proof_items_body" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_proof_items_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_proof_items" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_proof_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_setup_intro_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_setup_intro" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_setup_body_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_setup_body" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_setup_items_body_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_setup_items_body" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_setup_items_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_setup_items" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_setup_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_faq_intro_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_faq_intro" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_faq_questions" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_faq_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_final_intro_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_final_intro" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_final_body_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_final_body" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_final_items_body_inline_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_final_items_body" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_final_items_links" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_final_items" CASCADE;
  DROP TABLE "_site_pages_v_version_sections_final_links" CASCADE;
  DROP TABLE "_site_pages_v" CASCADE;
  DROP TABLE "website_page_publications" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_website_pages_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_website_page_publications_fk";
  
  DROP INDEX "payload_locked_documents_rels_site_pages_id_idx";
  DROP INDEX "payload_locked_documents_rels_website_page_publications__idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "site_pages_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "website_page_publications_id";
  DROP TYPE "public"."enum_site_pages_slug";
  DROP TYPE "public"."enum_site_pages_status";
  DROP TYPE "public"."enum__site_pages_v_version_slug";
  DROP TYPE "public"."enum__site_pages_v_version_status";
  DROP TYPE "public"."enum_website_page_publications_kind";
  DROP TYPE "public"."enum_website_page_publications_state";
  DROP TYPE "public"."enum_website_page_publications_operation";`)
}
