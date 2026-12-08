import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_pages_page_family" AS ENUM('home', 'product', 'feature', 'solution', 'company', 'pricing', 'article', 'case-study', 'landing', 'policy', 'campaign');
  CREATE TYPE "public"."enum__site_pages_v_version_page_family" AS ENUM('home', 'product', 'feature', 'solution', 'company', 'pricing', 'article', 'case-study', 'landing', 'policy', 'campaign');
  CREATE TYPE "public"."enum_nav_hdr_panel_variant" AS ENUM('product', 'solutions', 'resources');
  CREATE TYPE "public"."enum_website_navigation_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__nav_hdr_v_panel_variant" AS ENUM('product', 'solutions', 'resources');
  CREATE TYPE "public"."enum__website_navigation_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "wp_sec_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "wp_sec_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "wp_cards_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "wp_card_art" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"image_id" integer,
  	"mobile_image_id" integer,
  	"alt" varchar,
  	"url" varchar,
  	"mobile_url" varchar,
  	"asset_key" varchar
  );
  
  CREATE TABLE "wp_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar,
  	"body" jsonb
  );
  
  CREATE TABLE "wp_sec_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "wp_art" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"image_id" integer,
  	"mobile_image_id" integer,
  	"alt" varchar,
  	"url" varchar,
  	"mobile_url" varchar,
  	"asset_key" varchar
  );
  
  CREATE TABLE "wp_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"question" varchar,
  	"answer" jsonb
  );
  
  CREATE TABLE "wp_sec" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar,
  	"eyebrow" varchar,
  	"body" jsonb
  );
  
  CREATE TABLE "site_pages_article_terms" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"taxonomy" varchar,
  	"slug" varchar,
  	"name" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "wp_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"src" varchar,
  	"image_id" integer,
  	"alt" varchar,
  	"width" numeric,
  	"height" numeric,
  	"source_usage_id" varchar,
  	"reason" varchar,
  	"sha256" varchar,
  	"original_src" varchar
  );
  
  CREATE TABLE "_wp_sec_v_intro_inline_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_wp_sec_v_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_wp_cards_v_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_wp_card_art_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"image_id" integer,
  	"mobile_image_id" integer,
  	"alt" varchar,
  	"url" varchar,
  	"mobile_url" varchar,
  	"asset_key" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_wp_cards_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar,
  	"body" jsonb,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_wp_sec_v_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_wp_art_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"image_id" integer,
  	"mobile_image_id" integer,
  	"alt" varchar,
  	"url" varchar,
  	"mobile_url" varchar,
  	"asset_key" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_wp_faq_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"question" varchar,
  	"answer" jsonb,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_wp_sec_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"title" varchar,
  	"eyebrow" varchar,
  	"body" jsonb,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_pages_v_version_article_terms" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"taxonomy" varchar,
  	"slug" varchar,
  	"name" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_wp_figures_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"src" varchar,
  	"image_id" integer,
  	"alt" varchar,
  	"width" numeric,
  	"height" numeric,
  	"source_usage_id" varchar,
  	"reason" varchar,
  	"sha256" varchar,
  	"original_src" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "nav_sec_lnk" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"href" varchar,
  	"description" varchar,
  	"icon" varchar
  );
  
  CREATE TABLE "nav_sec" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "nav_hdr_lnk" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"href" varchar,
  	"description" varchar,
  	"icon" varchar
  );
  
  CREATE TABLE "nav_hdr" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"href" varchar,
  	"panel_variant" "enum_nav_hdr_panel_variant",
  	"featured_title" varchar,
  	"featured_href" varchar,
  	"featured_description" varchar,
  	"featured_icon" varchar
  );
  
  CREATE TABLE "nav_ftr_lnk" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"href" varchar,
  	"description" varchar,
  	"icon" varchar
  );
  
  CREATE TABLE "nav_ftr" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "nav_legal" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"href" varchar,
  	"description" varchar,
  	"icon" varchar
  );
  
  CREATE TABLE "nav_social" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"href" varchar,
  	"description" varchar,
  	"icon" varchar
  );
  
  CREATE TABLE "website_navigation" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"contract_version" varchar DEFAULT 'website.navigation.v1',
  	"contact_phone" varchar,
  	"contact_phone_href" varchar,
  	"contact_email" varchar,
  	"contact_address" varchar,
  	"actions_login_title" varchar,
  	"actions_login_href" varchar,
  	"actions_login_description" varchar,
  	"actions_login_icon" varchar,
  	"actions_demo_title" varchar,
  	"actions_demo_href" varchar,
  	"actions_demo_description" varchar,
  	"actions_demo_icon" varchar,
  	"actions_sign_up_title" varchar,
  	"actions_sign_up_href" varchar,
  	"actions_sign_up_description" varchar,
  	"actions_sign_up_icon" varchar,
  	"source_import" jsonb,
  	"_status" "enum_website_navigation_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_nav_sec_lnk_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"href" varchar,
  	"description" varchar,
  	"icon" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_nav_sec_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_nav_hdr_lnk_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"href" varchar,
  	"description" varchar,
  	"icon" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_nav_hdr_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"href" varchar,
  	"panel_variant" "enum__nav_hdr_v_panel_variant",
  	"featured_title" varchar,
  	"featured_href" varchar,
  	"featured_description" varchar,
  	"featured_icon" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_nav_ftr_lnk_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"href" varchar,
  	"description" varchar,
  	"icon" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_nav_ftr_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_nav_legal_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"href" varchar,
  	"description" varchar,
  	"icon" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_nav_social_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"href" varchar,
  	"description" varchar,
  	"icon" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_website_navigation_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_contract_version" varchar DEFAULT 'website.navigation.v1',
  	"version_contact_phone" varchar,
  	"version_contact_phone_href" varchar,
  	"version_contact_email" varchar,
  	"version_contact_address" varchar,
  	"version_actions_login_title" varchar,
  	"version_actions_login_href" varchar,
  	"version_actions_login_description" varchar,
  	"version_actions_login_icon" varchar,
  	"version_actions_demo_title" varchar,
  	"version_actions_demo_href" varchar,
  	"version_actions_demo_description" varchar,
  	"version_actions_demo_icon" varchar,
  	"version_actions_sign_up_title" varchar,
  	"version_actions_sign_up_href" varchar,
  	"version_actions_sign_up_description" varchar,
  	"version_actions_sign_up_icon" varchar,
  	"version_source_import" jsonb,
  	"version__status" "enum__website_navigation_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "site_pages" ALTER COLUMN "slug" DROP DEFAULT;
  ALTER TABLE "site_pages" ALTER COLUMN "slug" SET DATA TYPE varchar USING "slug"::text;
  ALTER TABLE "site_pages" ALTER COLUMN "slug" SET DEFAULT 'home';
  ALTER TABLE "_site_pages_v" ALTER COLUMN "version_slug" DROP DEFAULT;
  ALTER TABLE "_site_pages_v" ALTER COLUMN "version_slug" SET DATA TYPE varchar USING "version_slug"::text;
  ALTER TABLE "_site_pages_v" ALTER COLUMN "version_slug" SET DEFAULT 'home';
  ALTER TABLE "site_pages" ADD COLUMN "page_family" "enum_site_pages_page_family" DEFAULT 'home';
  ALTER TABLE "site_pages" ADD COLUMN "template_key" varchar DEFAULT 'home';
  ALTER TABLE "site_pages" ADD COLUMN "allow_template_clone" boolean DEFAULT false;
  ALTER TABLE "site_pages" ADD COLUMN "template_source_id" integer;
  ALTER TABLE "site_pages" ADD COLUMN "article_content" jsonb;
  ALTER TABLE "site_pages" ADD COLUMN "article_excerpt" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_author_display_name" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_author_slug" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_author_bio" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_author_avatar_url" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_author_website_url" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_published_at" timestamp(3) with time zone;
  ALTER TABLE "site_pages" ADD COLUMN "article_updated_at" timestamp(3) with time zone;
  ALTER TABLE "site_pages" ADD COLUMN "article_source_document_id" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_lead_image_id" integer;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_lead_alt" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_lead_src" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_lead_mobile_src" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_lead_width" numeric;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_lead_height" numeric;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_lead_sha256" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_list_image_id" integer;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_list_alt" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_list_src" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_list_mobile_src" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_list_width" numeric;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_list_height" numeric;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_list_sha256" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_featured_image_id" integer;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_featured_alt" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_featured_src" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_featured_mobile_src" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_featured_width" numeric;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_featured_height" numeric;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_featured_sha256" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_related_image_id" integer;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_related_alt" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_related_src" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_related_mobile_src" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_related_width" numeric;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_related_height" numeric;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_related_sha256" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_open_graph_image_id" integer;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_open_graph_alt" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_open_graph_src" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_open_graph_mobile_src" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_open_graph_width" numeric;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_open_graph_height" numeric;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_open_graph_sha256" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_twitter_image_id" integer;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_twitter_alt" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_twitter_src" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_twitter_mobile_src" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_twitter_width" numeric;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_twitter_height" numeric;
  ALTER TABLE "site_pages" ADD COLUMN "article_cover_twitter_sha256" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "meta_canonical" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "meta_robots_noindex" boolean;
  ALTER TABLE "site_pages" ADD COLUMN "meta_robots_nofollow" boolean;
  ALTER TABLE "site_pages" ADD COLUMN "meta_social_image_id" integer;
  ALTER TABLE "site_pages" ADD COLUMN "meta_twitter_title" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "meta_twitter_description" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "meta_twitter_image" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "meta_twitter_image_upload_id" integer;
  ALTER TABLE "site_pages" ADD COLUMN "meta_focus_keyword" varchar;
  ALTER TABLE "site_pages" ADD COLUMN "meta_breadcrumb_title" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_page_family" "enum__site_pages_v_version_page_family" DEFAULT 'home';
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_template_key" varchar DEFAULT 'home';
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_allow_template_clone" boolean DEFAULT false;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_template_source_id" integer;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_content" jsonb;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_excerpt" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_author_display_name" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_author_slug" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_author_bio" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_author_avatar_url" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_author_website_url" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_published_at" timestamp(3) with time zone;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_updated_at" timestamp(3) with time zone;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_source_document_id" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_lead_image_id" integer;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_lead_alt" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_lead_src" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_lead_mobile_src" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_lead_width" numeric;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_lead_height" numeric;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_lead_sha256" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_list_image_id" integer;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_list_alt" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_list_src" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_list_mobile_src" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_list_width" numeric;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_list_height" numeric;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_list_sha256" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_featured_image_id" integer;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_featured_alt" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_featured_src" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_featured_mobile_src" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_featured_width" numeric;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_featured_height" numeric;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_featured_sha256" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_related_image_id" integer;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_related_alt" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_related_src" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_related_mobile_src" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_related_width" numeric;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_related_height" numeric;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_related_sha256" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_open_graph_image_id" integer;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_open_graph_alt" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_open_graph_src" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_open_graph_mobile_src" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_open_graph_width" numeric;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_open_graph_height" numeric;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_open_graph_sha256" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_twitter_image_id" integer;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_twitter_alt" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_twitter_src" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_twitter_mobile_src" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_twitter_width" numeric;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_twitter_height" numeric;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_article_cover_twitter_sha256" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_meta_canonical" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_meta_robots_noindex" boolean;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_meta_robots_nofollow" boolean;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_meta_social_image_id" integer;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_meta_twitter_title" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_meta_twitter_description" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_meta_twitter_image" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_meta_twitter_image_upload_id" integer;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_meta_focus_keyword" varchar;
  ALTER TABLE "_site_pages_v" ADD COLUMN "version_meta_breadcrumb_title" varchar;
  ALTER TABLE "wp_sec_intro_inline_links" ADD CONSTRAINT "wp_sec_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wp_sec_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wp_sec_intro" ADD CONSTRAINT "wp_sec_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wp_sec"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wp_cards_links" ADD CONSTRAINT "wp_cards_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wp_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wp_card_art" ADD CONSTRAINT "wp_card_art_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "wp_card_art" ADD CONSTRAINT "wp_card_art_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "wp_card_art" ADD CONSTRAINT "wp_card_art_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wp_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wp_cards" ADD CONSTRAINT "wp_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wp_sec"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wp_sec_links" ADD CONSTRAINT "wp_sec_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wp_sec"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wp_art" ADD CONSTRAINT "wp_art_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "wp_art" ADD CONSTRAINT "wp_art_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "wp_art" ADD CONSTRAINT "wp_art_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wp_sec"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wp_faq" ADD CONSTRAINT "wp_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wp_sec"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wp_sec" ADD CONSTRAINT "wp_sec_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_article_terms" ADD CONSTRAINT "site_pages_article_terms_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wp_figures" ADD CONSTRAINT "wp_figures_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "wp_figures" ADD CONSTRAINT "wp_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wp_sec_v_intro_inline_links" ADD CONSTRAINT "_wp_sec_v_intro_inline_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_wp_sec_v_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wp_sec_v_intro" ADD CONSTRAINT "_wp_sec_v_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_wp_sec_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wp_cards_v_links" ADD CONSTRAINT "_wp_cards_v_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_wp_cards_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wp_card_art_v" ADD CONSTRAINT "_wp_card_art_v_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_wp_card_art_v" ADD CONSTRAINT "_wp_card_art_v_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_wp_card_art_v" ADD CONSTRAINT "_wp_card_art_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_wp_cards_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wp_cards_v" ADD CONSTRAINT "_wp_cards_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_wp_sec_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wp_sec_v_links" ADD CONSTRAINT "_wp_sec_v_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_wp_sec_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wp_art_v" ADD CONSTRAINT "_wp_art_v_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_wp_art_v" ADD CONSTRAINT "_wp_art_v_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_wp_art_v" ADD CONSTRAINT "_wp_art_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_wp_sec_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wp_faq_v" ADD CONSTRAINT "_wp_faq_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_wp_sec_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wp_sec_v" ADD CONSTRAINT "_wp_sec_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_pages_v_version_article_terms" ADD CONSTRAINT "_site_pages_v_version_article_terms_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wp_figures_v" ADD CONSTRAINT "_wp_figures_v_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_wp_figures_v" ADD CONSTRAINT "_wp_figures_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nav_sec_lnk" ADD CONSTRAINT "nav_sec_lnk_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."nav_sec"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nav_sec" ADD CONSTRAINT "nav_sec_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."nav_hdr"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nav_hdr_lnk" ADD CONSTRAINT "nav_hdr_lnk_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."nav_hdr"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nav_hdr" ADD CONSTRAINT "nav_hdr_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website_navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nav_ftr_lnk" ADD CONSTRAINT "nav_ftr_lnk_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."nav_ftr"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nav_ftr" ADD CONSTRAINT "nav_ftr_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website_navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nav_legal" ADD CONSTRAINT "nav_legal_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website_navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nav_social" ADD CONSTRAINT "nav_social_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website_navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_nav_sec_lnk_v" ADD CONSTRAINT "_nav_sec_lnk_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_nav_sec_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_nav_sec_v" ADD CONSTRAINT "_nav_sec_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_nav_hdr_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_nav_hdr_lnk_v" ADD CONSTRAINT "_nav_hdr_lnk_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_nav_hdr_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_nav_hdr_v" ADD CONSTRAINT "_nav_hdr_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_navigation_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_nav_ftr_lnk_v" ADD CONSTRAINT "_nav_ftr_lnk_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_nav_ftr_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_nav_ftr_v" ADD CONSTRAINT "_nav_ftr_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_navigation_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_nav_legal_v" ADD CONSTRAINT "_nav_legal_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_navigation_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_nav_social_v" ADD CONSTRAINT "_nav_social_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_navigation_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "wp_sec_intro_inline_links_order_idx" ON "wp_sec_intro_inline_links" USING btree ("_order");
  CREATE INDEX "wp_sec_intro_inline_links_parent_id_idx" ON "wp_sec_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "wp_sec_intro_order_idx" ON "wp_sec_intro" USING btree ("_order");
  CREATE INDEX "wp_sec_intro_parent_id_idx" ON "wp_sec_intro" USING btree ("_parent_id");
  CREATE INDEX "wp_cards_links_order_idx" ON "wp_cards_links" USING btree ("_order");
  CREATE INDEX "wp_cards_links_parent_id_idx" ON "wp_cards_links" USING btree ("_parent_id");
  CREATE INDEX "wp_card_art_order_idx" ON "wp_card_art" USING btree ("_order");
  CREATE INDEX "wp_card_art_parent_id_idx" ON "wp_card_art" USING btree ("_parent_id");
  CREATE INDEX "wp_card_art_image_idx" ON "wp_card_art" USING btree ("image_id");
  CREATE INDEX "wp_card_art_mobile_image_idx" ON "wp_card_art" USING btree ("mobile_image_id");
  CREATE INDEX "wp_cards_order_idx" ON "wp_cards" USING btree ("_order");
  CREATE INDEX "wp_cards_parent_id_idx" ON "wp_cards" USING btree ("_parent_id");
  CREATE INDEX "wp_sec_links_order_idx" ON "wp_sec_links" USING btree ("_order");
  CREATE INDEX "wp_sec_links_parent_id_idx" ON "wp_sec_links" USING btree ("_parent_id");
  CREATE INDEX "wp_art_order_idx" ON "wp_art" USING btree ("_order");
  CREATE INDEX "wp_art_parent_id_idx" ON "wp_art" USING btree ("_parent_id");
  CREATE INDEX "wp_art_image_idx" ON "wp_art" USING btree ("image_id");
  CREATE INDEX "wp_art_mobile_image_idx" ON "wp_art" USING btree ("mobile_image_id");
  CREATE INDEX "wp_faq_order_idx" ON "wp_faq" USING btree ("_order");
  CREATE INDEX "wp_faq_parent_id_idx" ON "wp_faq" USING btree ("_parent_id");
  CREATE INDEX "wp_sec_order_idx" ON "wp_sec" USING btree ("_order");
  CREATE INDEX "wp_sec_parent_id_idx" ON "wp_sec" USING btree ("_parent_id");
  CREATE INDEX "site_pages_article_terms_order_idx" ON "site_pages_article_terms" USING btree ("_order");
  CREATE INDEX "site_pages_article_terms_parent_id_idx" ON "site_pages_article_terms" USING btree ("_parent_id");
  CREATE INDEX "wp_figures_order_idx" ON "wp_figures" USING btree ("_order");
  CREATE INDEX "wp_figures_parent_id_idx" ON "wp_figures" USING btree ("_parent_id");
  CREATE INDEX "wp_figures_image_idx" ON "wp_figures" USING btree ("image_id");
  CREATE INDEX "_wp_sec_v_intro_inline_links_order_idx" ON "_wp_sec_v_intro_inline_links" USING btree ("_order");
  CREATE INDEX "_wp_sec_v_intro_inline_links_parent_id_idx" ON "_wp_sec_v_intro_inline_links" USING btree ("_parent_id");
  CREATE INDEX "_wp_sec_v_intro_order_idx" ON "_wp_sec_v_intro" USING btree ("_order");
  CREATE INDEX "_wp_sec_v_intro_parent_id_idx" ON "_wp_sec_v_intro" USING btree ("_parent_id");
  CREATE INDEX "_wp_cards_v_links_order_idx" ON "_wp_cards_v_links" USING btree ("_order");
  CREATE INDEX "_wp_cards_v_links_parent_id_idx" ON "_wp_cards_v_links" USING btree ("_parent_id");
  CREATE INDEX "_wp_card_art_v_order_idx" ON "_wp_card_art_v" USING btree ("_order");
  CREATE INDEX "_wp_card_art_v_parent_id_idx" ON "_wp_card_art_v" USING btree ("_parent_id");
  CREATE INDEX "_wp_card_art_v_image_idx" ON "_wp_card_art_v" USING btree ("image_id");
  CREATE INDEX "_wp_card_art_v_mobile_image_idx" ON "_wp_card_art_v" USING btree ("mobile_image_id");
  CREATE INDEX "_wp_cards_v_order_idx" ON "_wp_cards_v" USING btree ("_order");
  CREATE INDEX "_wp_cards_v_parent_id_idx" ON "_wp_cards_v" USING btree ("_parent_id");
  CREATE INDEX "_wp_sec_v_links_order_idx" ON "_wp_sec_v_links" USING btree ("_order");
  CREATE INDEX "_wp_sec_v_links_parent_id_idx" ON "_wp_sec_v_links" USING btree ("_parent_id");
  CREATE INDEX "_wp_art_v_order_idx" ON "_wp_art_v" USING btree ("_order");
  CREATE INDEX "_wp_art_v_parent_id_idx" ON "_wp_art_v" USING btree ("_parent_id");
  CREATE INDEX "_wp_art_v_image_idx" ON "_wp_art_v" USING btree ("image_id");
  CREATE INDEX "_wp_art_v_mobile_image_idx" ON "_wp_art_v" USING btree ("mobile_image_id");
  CREATE INDEX "_wp_faq_v_order_idx" ON "_wp_faq_v" USING btree ("_order");
  CREATE INDEX "_wp_faq_v_parent_id_idx" ON "_wp_faq_v" USING btree ("_parent_id");
  CREATE INDEX "_wp_sec_v_order_idx" ON "_wp_sec_v" USING btree ("_order");
  CREATE INDEX "_wp_sec_v_parent_id_idx" ON "_wp_sec_v" USING btree ("_parent_id");
  CREATE INDEX "_site_pages_v_version_article_terms_order_idx" ON "_site_pages_v_version_article_terms" USING btree ("_order");
  CREATE INDEX "_site_pages_v_version_article_terms_parent_id_idx" ON "_site_pages_v_version_article_terms" USING btree ("_parent_id");
  CREATE INDEX "_wp_figures_v_order_idx" ON "_wp_figures_v" USING btree ("_order");
  CREATE INDEX "_wp_figures_v_parent_id_idx" ON "_wp_figures_v" USING btree ("_parent_id");
  CREATE INDEX "_wp_figures_v_image_idx" ON "_wp_figures_v" USING btree ("image_id");
  CREATE INDEX "nav_sec_lnk_order_idx" ON "nav_sec_lnk" USING btree ("_order");
  CREATE INDEX "nav_sec_lnk_parent_id_idx" ON "nav_sec_lnk" USING btree ("_parent_id");
  CREATE INDEX "nav_sec_order_idx" ON "nav_sec" USING btree ("_order");
  CREATE INDEX "nav_sec_parent_id_idx" ON "nav_sec" USING btree ("_parent_id");
  CREATE INDEX "nav_hdr_lnk_order_idx" ON "nav_hdr_lnk" USING btree ("_order");
  CREATE INDEX "nav_hdr_lnk_parent_id_idx" ON "nav_hdr_lnk" USING btree ("_parent_id");
  CREATE INDEX "nav_hdr_order_idx" ON "nav_hdr" USING btree ("_order");
  CREATE INDEX "nav_hdr_parent_id_idx" ON "nav_hdr" USING btree ("_parent_id");
  CREATE INDEX "nav_ftr_lnk_order_idx" ON "nav_ftr_lnk" USING btree ("_order");
  CREATE INDEX "nav_ftr_lnk_parent_id_idx" ON "nav_ftr_lnk" USING btree ("_parent_id");
  CREATE INDEX "nav_ftr_order_idx" ON "nav_ftr" USING btree ("_order");
  CREATE INDEX "nav_ftr_parent_id_idx" ON "nav_ftr" USING btree ("_parent_id");
  CREATE INDEX "nav_legal_order_idx" ON "nav_legal" USING btree ("_order");
  CREATE INDEX "nav_legal_parent_id_idx" ON "nav_legal" USING btree ("_parent_id");
  CREATE INDEX "nav_social_order_idx" ON "nav_social" USING btree ("_order");
  CREATE INDEX "nav_social_parent_id_idx" ON "nav_social" USING btree ("_parent_id");
  CREATE INDEX "website_navigation__status_idx" ON "website_navigation" USING btree ("_status");
  CREATE INDEX "_nav_sec_lnk_v_order_idx" ON "_nav_sec_lnk_v" USING btree ("_order");
  CREATE INDEX "_nav_sec_lnk_v_parent_id_idx" ON "_nav_sec_lnk_v" USING btree ("_parent_id");
  CREATE INDEX "_nav_sec_v_order_idx" ON "_nav_sec_v" USING btree ("_order");
  CREATE INDEX "_nav_sec_v_parent_id_idx" ON "_nav_sec_v" USING btree ("_parent_id");
  CREATE INDEX "_nav_hdr_lnk_v_order_idx" ON "_nav_hdr_lnk_v" USING btree ("_order");
  CREATE INDEX "_nav_hdr_lnk_v_parent_id_idx" ON "_nav_hdr_lnk_v" USING btree ("_parent_id");
  CREATE INDEX "_nav_hdr_v_order_idx" ON "_nav_hdr_v" USING btree ("_order");
  CREATE INDEX "_nav_hdr_v_parent_id_idx" ON "_nav_hdr_v" USING btree ("_parent_id");
  CREATE INDEX "_nav_ftr_lnk_v_order_idx" ON "_nav_ftr_lnk_v" USING btree ("_order");
  CREATE INDEX "_nav_ftr_lnk_v_parent_id_idx" ON "_nav_ftr_lnk_v" USING btree ("_parent_id");
  CREATE INDEX "_nav_ftr_v_order_idx" ON "_nav_ftr_v" USING btree ("_order");
  CREATE INDEX "_nav_ftr_v_parent_id_idx" ON "_nav_ftr_v" USING btree ("_parent_id");
  CREATE INDEX "_nav_legal_v_order_idx" ON "_nav_legal_v" USING btree ("_order");
  CREATE INDEX "_nav_legal_v_parent_id_idx" ON "_nav_legal_v" USING btree ("_parent_id");
  CREATE INDEX "_nav_social_v_order_idx" ON "_nav_social_v" USING btree ("_order");
  CREATE INDEX "_nav_social_v_parent_id_idx" ON "_nav_social_v" USING btree ("_parent_id");
  CREATE INDEX "_website_navigation_v_version_version__status_idx" ON "_website_navigation_v" USING btree ("version__status");
  CREATE INDEX "_website_navigation_v_created_at_idx" ON "_website_navigation_v" USING btree ("created_at");
  CREATE INDEX "_website_navigation_v_updated_at_idx" ON "_website_navigation_v" USING btree ("updated_at");
  CREATE INDEX "_website_navigation_v_latest_idx" ON "_website_navigation_v" USING btree ("latest");
  ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_template_source_id_site_pages_id_fk" FOREIGN KEY ("template_source_id") REFERENCES "public"."site_pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_article_cover_lead_image_id_media_id_fk" FOREIGN KEY ("article_cover_lead_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_article_cover_list_image_id_media_id_fk" FOREIGN KEY ("article_cover_list_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_article_cover_featured_image_id_media_id_fk" FOREIGN KEY ("article_cover_featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_article_cover_related_image_id_media_id_fk" FOREIGN KEY ("article_cover_related_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_article_cover_open_graph_image_id_media_id_fk" FOREIGN KEY ("article_cover_open_graph_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_article_cover_twitter_image_id_media_id_fk" FOREIGN KEY ("article_cover_twitter_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_meta_social_image_id_media_id_fk" FOREIGN KEY ("meta_social_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_pages" ADD CONSTRAINT "site_pages_meta_twitter_image_upload_id_media_id_fk" FOREIGN KEY ("meta_twitter_image_upload_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_version_template_source_id_site_pages_id_fk" FOREIGN KEY ("version_template_source_id") REFERENCES "public"."site_pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_version_article_cover_lead_image_id_media_id_fk" FOREIGN KEY ("version_article_cover_lead_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_version_article_cover_list_image_id_media_id_fk" FOREIGN KEY ("version_article_cover_list_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_version_article_cover_featured_image_id_media_id_fk" FOREIGN KEY ("version_article_cover_featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_version_article_cover_related_image_id_media_id_fk" FOREIGN KEY ("version_article_cover_related_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_version_article_cover_open_graph_image_id_media_id_fk" FOREIGN KEY ("version_article_cover_open_graph_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_version_article_cover_twitter_image_id_media_id_fk" FOREIGN KEY ("version_article_cover_twitter_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_version_meta_social_image_id_media_id_fk" FOREIGN KEY ("version_meta_social_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_pages_v" ADD CONSTRAINT "_site_pages_v_version_meta_twitter_image_upload_id_media_id_fk" FOREIGN KEY ("version_meta_twitter_image_upload_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "site_pages_path_idx" ON "site_pages" USING btree ("path");
  CREATE INDEX "site_pages_template_source_idx" ON "site_pages" USING btree ("template_source_id");
  CREATE INDEX "site_pages_article_cover_lead_article_cover_lead_image_idx" ON "site_pages" USING btree ("article_cover_lead_image_id");
  CREATE INDEX "site_pages_article_cover_list_article_cover_list_image_idx" ON "site_pages" USING btree ("article_cover_list_image_id");
  CREATE INDEX "site_pages_article_cover_featured_article_cover_featured_idx" ON "site_pages" USING btree ("article_cover_featured_image_id");
  CREATE INDEX "site_pages_article_cover_related_article_cover_related_i_idx" ON "site_pages" USING btree ("article_cover_related_image_id");
  CREATE INDEX "site_pages_article_cover_open_graph_article_cover_open_g_idx" ON "site_pages" USING btree ("article_cover_open_graph_image_id");
  CREATE INDEX "site_pages_article_cover_twitter_article_cover_twitter_i_idx" ON "site_pages" USING btree ("article_cover_twitter_image_id");
  CREATE INDEX "site_pages_meta_meta_social_image_idx" ON "site_pages" USING btree ("meta_social_image_id");
  CREATE INDEX "site_pages_meta_twitter_meta_twitter_image_upload_idx" ON "site_pages" USING btree ("meta_twitter_image_upload_id");
  CREATE INDEX "_site_pages_v_version_version_path_idx" ON "_site_pages_v" USING btree ("version_path");
  CREATE INDEX "_site_pages_v_version_version_template_source_idx" ON "_site_pages_v" USING btree ("version_template_source_id");
  CREATE INDEX "_site_pages_v_version_article_cover_lead_version_article_idx" ON "_site_pages_v" USING btree ("version_article_cover_lead_image_id");
  CREATE INDEX "_site_pages_v_version_article_cover_list_version_article_idx" ON "_site_pages_v" USING btree ("version_article_cover_list_image_id");
  CREATE INDEX "_site_pages_v_version_article_cover_featured_version_art_idx" ON "_site_pages_v" USING btree ("version_article_cover_featured_image_id");
  CREATE INDEX "_site_pages_v_version_article_cover_related_version_arti_idx" ON "_site_pages_v" USING btree ("version_article_cover_related_image_id");
  CREATE INDEX "_site_pages_v_version_article_cover_open_graph_version_a_idx" ON "_site_pages_v" USING btree ("version_article_cover_open_graph_image_id");
  CREATE INDEX "_site_pages_v_version_article_cover_twitter_version_arti_idx" ON "_site_pages_v" USING btree ("version_article_cover_twitter_image_id");
  CREATE INDEX "_site_pages_v_version_meta_version_meta_social_image_idx" ON "_site_pages_v" USING btree ("version_meta_social_image_id");
  CREATE INDEX "_site_pages_v_version_meta_twitter_version_meta_twitter__idx" ON "_site_pages_v" USING btree ("version_meta_twitter_image_upload_id");
  DROP TYPE "public"."enum_site_pages_slug";
  DROP TYPE "public"."enum__site_pages_v_version_slug";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_pages_slug" AS ENUM('home');
  CREATE TYPE "public"."enum__site_pages_v_version_slug" AS ENUM('home');
  ALTER TABLE "wp_sec_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wp_sec_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wp_cards_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wp_card_art" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wp_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wp_sec_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wp_art" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wp_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wp_sec" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_article_terms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wp_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wp_sec_v_intro_inline_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wp_sec_v_intro" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wp_cards_v_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wp_card_art_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wp_cards_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wp_sec_v_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wp_art_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wp_faq_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wp_sec_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_pages_v_version_article_terms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wp_figures_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "nav_sec_lnk" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "nav_sec" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "nav_hdr_lnk" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "nav_hdr" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "nav_ftr_lnk" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "nav_ftr" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "nav_legal" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "nav_social" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "website_navigation" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_nav_sec_lnk_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_nav_sec_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_nav_hdr_lnk_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_nav_hdr_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_nav_ftr_lnk_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_nav_ftr_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_nav_legal_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_nav_social_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_website_navigation_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "wp_sec_intro_inline_links" CASCADE;
  DROP TABLE "wp_sec_intro" CASCADE;
  DROP TABLE "wp_cards_links" CASCADE;
  DROP TABLE "wp_card_art" CASCADE;
  DROP TABLE "wp_cards" CASCADE;
  DROP TABLE "wp_sec_links" CASCADE;
  DROP TABLE "wp_art" CASCADE;
  DROP TABLE "wp_faq" CASCADE;
  DROP TABLE "wp_sec" CASCADE;
  DROP TABLE "site_pages_article_terms" CASCADE;
  DROP TABLE "wp_figures" CASCADE;
  DROP TABLE "_wp_sec_v_intro_inline_links" CASCADE;
  DROP TABLE "_wp_sec_v_intro" CASCADE;
  DROP TABLE "_wp_cards_v_links" CASCADE;
  DROP TABLE "_wp_card_art_v" CASCADE;
  DROP TABLE "_wp_cards_v" CASCADE;
  DROP TABLE "_wp_sec_v_links" CASCADE;
  DROP TABLE "_wp_art_v" CASCADE;
  DROP TABLE "_wp_faq_v" CASCADE;
  DROP TABLE "_wp_sec_v" CASCADE;
  DROP TABLE "_site_pages_v_version_article_terms" CASCADE;
  DROP TABLE "_wp_figures_v" CASCADE;
  DROP TABLE "nav_sec_lnk" CASCADE;
  DROP TABLE "nav_sec" CASCADE;
  DROP TABLE "nav_hdr_lnk" CASCADE;
  DROP TABLE "nav_hdr" CASCADE;
  DROP TABLE "nav_ftr_lnk" CASCADE;
  DROP TABLE "nav_ftr" CASCADE;
  DROP TABLE "nav_legal" CASCADE;
  DROP TABLE "nav_social" CASCADE;
  DROP TABLE "website_navigation" CASCADE;
  DROP TABLE "_nav_sec_lnk_v" CASCADE;
  DROP TABLE "_nav_sec_v" CASCADE;
  DROP TABLE "_nav_hdr_lnk_v" CASCADE;
  DROP TABLE "_nav_hdr_v" CASCADE;
  DROP TABLE "_nav_ftr_lnk_v" CASCADE;
  DROP TABLE "_nav_ftr_v" CASCADE;
  DROP TABLE "_nav_legal_v" CASCADE;
  DROP TABLE "_nav_social_v" CASCADE;
  DROP TABLE "_website_navigation_v" CASCADE;
  ALTER TABLE "site_pages" DROP CONSTRAINT "site_pages_template_source_id_site_pages_id_fk";
  
  ALTER TABLE "site_pages" DROP CONSTRAINT "site_pages_article_cover_lead_image_id_media_id_fk";
  
  ALTER TABLE "site_pages" DROP CONSTRAINT "site_pages_article_cover_list_image_id_media_id_fk";
  
  ALTER TABLE "site_pages" DROP CONSTRAINT "site_pages_article_cover_featured_image_id_media_id_fk";
  
  ALTER TABLE "site_pages" DROP CONSTRAINT "site_pages_article_cover_related_image_id_media_id_fk";
  
  ALTER TABLE "site_pages" DROP CONSTRAINT "site_pages_article_cover_open_graph_image_id_media_id_fk";
  
  ALTER TABLE "site_pages" DROP CONSTRAINT "site_pages_article_cover_twitter_image_id_media_id_fk";
  
  ALTER TABLE "site_pages" DROP CONSTRAINT "site_pages_meta_social_image_id_media_id_fk";
  
  ALTER TABLE "site_pages" DROP CONSTRAINT "site_pages_meta_twitter_image_upload_id_media_id_fk";
  
  ALTER TABLE "_site_pages_v" DROP CONSTRAINT "_site_pages_v_version_template_source_id_site_pages_id_fk";
  
  ALTER TABLE "_site_pages_v" DROP CONSTRAINT "_site_pages_v_version_article_cover_lead_image_id_media_id_fk";
  
  ALTER TABLE "_site_pages_v" DROP CONSTRAINT "_site_pages_v_version_article_cover_list_image_id_media_id_fk";
  
  ALTER TABLE "_site_pages_v" DROP CONSTRAINT "_site_pages_v_version_article_cover_featured_image_id_media_id_fk";
  
  ALTER TABLE "_site_pages_v" DROP CONSTRAINT "_site_pages_v_version_article_cover_related_image_id_media_id_fk";
  
  ALTER TABLE "_site_pages_v" DROP CONSTRAINT "_site_pages_v_version_article_cover_open_graph_image_id_media_id_fk";
  
  ALTER TABLE "_site_pages_v" DROP CONSTRAINT "_site_pages_v_version_article_cover_twitter_image_id_media_id_fk";
  
  ALTER TABLE "_site_pages_v" DROP CONSTRAINT "_site_pages_v_version_meta_social_image_id_media_id_fk";
  
  ALTER TABLE "_site_pages_v" DROP CONSTRAINT "_site_pages_v_version_meta_twitter_image_upload_id_media_id_fk";
  
  DROP INDEX "site_pages_path_idx";
  DROP INDEX "site_pages_template_source_idx";
  DROP INDEX "site_pages_article_cover_lead_article_cover_lead_image_idx";
  DROP INDEX "site_pages_article_cover_list_article_cover_list_image_idx";
  DROP INDEX "site_pages_article_cover_featured_article_cover_featured_idx";
  DROP INDEX "site_pages_article_cover_related_article_cover_related_i_idx";
  DROP INDEX "site_pages_article_cover_open_graph_article_cover_open_g_idx";
  DROP INDEX "site_pages_article_cover_twitter_article_cover_twitter_i_idx";
  DROP INDEX "site_pages_meta_meta_social_image_idx";
  DROP INDEX "site_pages_meta_twitter_meta_twitter_image_upload_idx";
  DROP INDEX "_site_pages_v_version_version_path_idx";
  DROP INDEX "_site_pages_v_version_version_template_source_idx";
  DROP INDEX "_site_pages_v_version_article_cover_lead_version_article_idx";
  DROP INDEX "_site_pages_v_version_article_cover_list_version_article_idx";
  DROP INDEX "_site_pages_v_version_article_cover_featured_version_art_idx";
  DROP INDEX "_site_pages_v_version_article_cover_related_version_arti_idx";
  DROP INDEX "_site_pages_v_version_article_cover_open_graph_version_a_idx";
  DROP INDEX "_site_pages_v_version_article_cover_twitter_version_arti_idx";
  DROP INDEX "_site_pages_v_version_meta_version_meta_social_image_idx";
  DROP INDEX "_site_pages_v_version_meta_twitter_version_meta_twitter__idx";
  ALTER TABLE "site_pages" ALTER COLUMN "slug" SET DEFAULT 'home'::"public"."enum_site_pages_slug";
  ALTER TABLE "site_pages" ALTER COLUMN "slug" SET DATA TYPE "public"."enum_site_pages_slug" USING "slug"::"public"."enum_site_pages_slug";
  ALTER TABLE "_site_pages_v" ALTER COLUMN "version_slug" SET DEFAULT 'home'::"public"."enum__site_pages_v_version_slug";
  ALTER TABLE "_site_pages_v" ALTER COLUMN "version_slug" SET DATA TYPE "public"."enum__site_pages_v_version_slug" USING "version_slug"::"public"."enum__site_pages_v_version_slug";
  ALTER TABLE "site_pages" DROP COLUMN "page_family";
  ALTER TABLE "site_pages" DROP COLUMN "template_key";
  ALTER TABLE "site_pages" DROP COLUMN "allow_template_clone";
  ALTER TABLE "site_pages" DROP COLUMN "template_source_id";
  ALTER TABLE "site_pages" DROP COLUMN "article_content";
  ALTER TABLE "site_pages" DROP COLUMN "article_excerpt";
  ALTER TABLE "site_pages" DROP COLUMN "article_author_display_name";
  ALTER TABLE "site_pages" DROP COLUMN "article_author_slug";
  ALTER TABLE "site_pages" DROP COLUMN "article_author_bio";
  ALTER TABLE "site_pages" DROP COLUMN "article_author_avatar_url";
  ALTER TABLE "site_pages" DROP COLUMN "article_author_website_url";
  ALTER TABLE "site_pages" DROP COLUMN "article_published_at";
  ALTER TABLE "site_pages" DROP COLUMN "article_updated_at";
  ALTER TABLE "site_pages" DROP COLUMN "article_source_document_id";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_lead_image_id";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_lead_alt";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_lead_src";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_lead_mobile_src";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_lead_width";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_lead_height";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_lead_sha256";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_list_image_id";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_list_alt";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_list_src";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_list_mobile_src";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_list_width";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_list_height";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_list_sha256";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_featured_image_id";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_featured_alt";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_featured_src";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_featured_mobile_src";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_featured_width";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_featured_height";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_featured_sha256";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_related_image_id";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_related_alt";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_related_src";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_related_mobile_src";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_related_width";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_related_height";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_related_sha256";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_open_graph_image_id";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_open_graph_alt";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_open_graph_src";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_open_graph_mobile_src";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_open_graph_width";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_open_graph_height";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_open_graph_sha256";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_twitter_image_id";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_twitter_alt";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_twitter_src";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_twitter_mobile_src";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_twitter_width";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_twitter_height";
  ALTER TABLE "site_pages" DROP COLUMN "article_cover_twitter_sha256";
  ALTER TABLE "site_pages" DROP COLUMN "meta_canonical";
  ALTER TABLE "site_pages" DROP COLUMN "meta_robots_noindex";
  ALTER TABLE "site_pages" DROP COLUMN "meta_robots_nofollow";
  ALTER TABLE "site_pages" DROP COLUMN "meta_social_image_id";
  ALTER TABLE "site_pages" DROP COLUMN "meta_twitter_title";
  ALTER TABLE "site_pages" DROP COLUMN "meta_twitter_description";
  ALTER TABLE "site_pages" DROP COLUMN "meta_twitter_image";
  ALTER TABLE "site_pages" DROP COLUMN "meta_twitter_image_upload_id";
  ALTER TABLE "site_pages" DROP COLUMN "meta_focus_keyword";
  ALTER TABLE "site_pages" DROP COLUMN "meta_breadcrumb_title";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_page_family";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_template_key";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_allow_template_clone";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_template_source_id";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_content";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_excerpt";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_author_display_name";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_author_slug";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_author_bio";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_author_avatar_url";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_author_website_url";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_published_at";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_updated_at";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_source_document_id";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_lead_image_id";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_lead_alt";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_lead_src";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_lead_mobile_src";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_lead_width";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_lead_height";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_lead_sha256";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_list_image_id";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_list_alt";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_list_src";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_list_mobile_src";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_list_width";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_list_height";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_list_sha256";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_featured_image_id";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_featured_alt";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_featured_src";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_featured_mobile_src";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_featured_width";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_featured_height";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_featured_sha256";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_related_image_id";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_related_alt";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_related_src";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_related_mobile_src";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_related_width";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_related_height";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_related_sha256";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_open_graph_image_id";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_open_graph_alt";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_open_graph_src";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_open_graph_mobile_src";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_open_graph_width";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_open_graph_height";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_open_graph_sha256";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_twitter_image_id";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_twitter_alt";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_twitter_src";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_twitter_mobile_src";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_twitter_width";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_twitter_height";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_article_cover_twitter_sha256";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_meta_canonical";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_meta_robots_noindex";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_meta_robots_nofollow";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_meta_social_image_id";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_meta_twitter_title";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_meta_twitter_description";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_meta_twitter_image";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_meta_twitter_image_upload_id";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_meta_focus_keyword";
  ALTER TABLE "_site_pages_v" DROP COLUMN "version_meta_breadcrumb_title";
  DROP TYPE "public"."enum_site_pages_page_family";
  DROP TYPE "public"."enum__site_pages_v_version_page_family";
  DROP TYPE "public"."enum_nav_hdr_panel_variant";
  DROP TYPE "public"."enum_website_navigation_status";
  DROP TYPE "public"."enum__nav_hdr_v_panel_variant";
  DROP TYPE "public"."enum__website_navigation_v_version_status";`)
}
