-- Apply only to the EXISTING resource_cms authoring DB after E2 exact role review.
-- No new CMS DB, no schema/table creation, no published/draft/user/media import.
BEGIN;
SET LOCAL lock_timeout = '2s';
SET LOCAL statement_timeout = '15s';
DO $$ BEGIN
 IF current_database() <> 'resource_cms' THEN RAISE EXCEPTION 'WRONG_AUTHORING_DATABASE'; END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='website_cms_production_observer') THEN
  CREATE ROLE website_cms_production_observer NOLOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 2;
 END IF;
 IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='website_cms_production_observer' AND (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls)) THEN RAISE EXCEPTION 'UNSAFE_EXISTING_ROLE'; END IF;
 IF EXISTS (SELECT 1 FROM pg_auth_members m JOIN pg_roles r ON r.oid=m.member WHERE r.rolname='website_cms_production_observer') THEN RAISE EXCEPTION 'UNSAFE_EXISTING_MEMBERSHIP'; END IF;
 IF has_table_privilege('website_cms_production_observer','public.website_page_publications','INSERT,UPDATE,DELETE,TRUNCATE,TRIGGER') OR has_table_privilege('website_cms_production_observer','public.resource_publications','INSERT,UPDATE,DELETE,TRUNCATE,TRIGGER') THEN RAISE EXCEPTION 'UNSAFE_EXISTING_WRITE_PRIVILEGES'; END IF;
END $$;
GRANT CONNECT ON DATABASE resource_cms TO website_cms_production_observer;
GRANT USAGE ON SCHEMA public TO website_cms_production_observer;
GRANT SELECT(id,kind,event_key,state,completed_revision,build_id) ON public.website_page_publications,public.resource_publications TO website_cms_production_observer;
ALTER ROLE website_cms_production_observer SET default_transaction_read_only = on;
COMMIT;
-- E2's private provisioning step sets LOGIN + a privately generated SCRAM verifier,
-- storing its secret only in the scoped Standard SecureString parameter/config.
-- Do not GRANT membership, table writes, sequences, CMS users, or customer DBs.
