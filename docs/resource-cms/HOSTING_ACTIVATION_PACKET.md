# Resources CMS — existing-target activation packet

Task3cba38dc-53c8-4bd8-980a-368d533ebc95, inspected December7,2026. W3 is integration/promotion owner. This packet proposes no new paid capacity or production action. Actual metadata in HOSTING_METADATA.json and HOST_PROCESS_METADATA.json; all queries read-only, SSM116591e1-c5ef-4b24-abb5-31f382df5eed completedSuccess/0 on three existing hosts. No environment/secret values or business rows exported.

## Observed target state

- v2.smoothhiring.com: CloudFront EW3J2O9DNSWYL→smoothhiring-marketing-v2.s3.us-east-1.amazonaws.com. Static object hosting cannot run Payload or request-time Astro code. W1's explicit CMS-build mode can publish a source-backed static build; subsequent CMS changes need controlled rebuild/promotion.
- resources-staging.smoothhiring.com currently aliases product staging distribution E1Z6KACBV435NP→smoothhiring-react-staging S3, not a separate Payload service. Do not overwrite that product bucket as a guessed CMS deployment.
- resources.smoothhiring.com currently belongs to E2O2WRCWTC6KI6 (also smoothhiring.com/www/help), with n1.smoothhrms.com/origin.smoothhiring.com/api.smoothhiring.com/resources-production S3 origins. E185ZBO2WGN7JH wildcard product distribution also contains resources-production origin. A wildcard/HTML200 is not proof of a CMS endpoint.
- Existing staging PostgreSQL RDS staging-restored-2023-11-24 is available on5432. No Payload database/role/config is established by that metadata; do not point Payload at native ATS schema or use its dev schema push there. Production RDS remains separate and untouched.
- us-east-1 ECS clusters[], AppRunner services[], Amplify apps[], functions filteredresource|cms[]; Payload-named SSM parameter metadata[] at checked time. Existing pipeline names contain no dedicated resourceCMS pipeline. This is scoped discovery, not proof of absence in all accounts/regions/external hosts.
- i-0c08c9b008d5d223e named smooth-hiring-stg-node is STOPPED. Restart would be an infrastructure/capacity change, not done.
- i-0ef5819b8ba73615d is running production Node with node2/nginx, ports8000/8080 and existing Java/Redis/RabbitMQ containers. Saved PM2 server.js metadata is not active staging identity. No Payload package found in the narrow candidate directories. Do not use it as staging.
- i-0ef4ad5d01f301047 runs existing Frappe benches, nginx/gunicorn, Docker and Node processes. i-0c932528bd77e2164 is the existing wildcard Frappe proxy. No Payload package/container/proxy was found in inspected metadata. These are shared production suite services; no capacity/isolation approval inferred and no containers/routes changed.

## Reviewable safe path

1. W3 can integrate the committed CMS and bounded native resource API into its source branches and produce/test the full Astro CMS-build artifact locally now. CMS is the content source, not a hardcoded page fallback. This does not require live AI activation.
2. **Accountable blocker E-Worker1**: designate an actual approved non-production Payload process target, verify capacity/isolation/Node22.23.5 compatibility, and establish its immutable build/restart/health/rollback procedure. No existing Payload target was identified. Candidate reuse of suite compute needs explicit host/container/port ownership review; stopping/starting/provisioning resources is not part of this read-only packet.
3. On the designated target, obtain actual owned resourceCMS database+role on designated staging Postgres with a separate schema/database and migration plan/backup. Keep a private >=32char PAYLOAD_SECRET stable across restarts, native editor bootstrap identity, CMS HTTPS origin and exact Astro/admin CORS+CSRF allowlist. No native ATS table alteration. Enforce correct NODE_ENV and no dev push against shared data. W3/E1 reserve exact target/db/ref before any activation.
4. Import the content packet preserving all673registryIDs/656baseline routes, approved+1ForeignLanguage route and two held/unpublished records. Check source hashes, actualSQL/public counts, private drafts/versions, full pagination, original assets/workflow config, editor publish/rebuild propagation, restart persistence and rollback on that exact target. Existing local proof is not remote acceptance.
5. W3 promotes the exact verified static Astro build to the specifically authorized existing marketing-v2 prefix/distribution only after integrated acceptance. Keep product staging/resources aliases and apex origins unchanged unless explicitly included in a reviewed action. Record S3manifest/releaseprefix/CloudFrontbehavior/ETag, previousartifact rollback, smoke/browser evidence.
6. Native resource POST remains default-disabled for metered provider calls. B-Parent owns any model/cap/spending decision; E1 binds trusted admission only after policy exists. No new provider calls, keys, paid services or CRM approval workflow.

## Concrete readiness

Local actual CMS full-body import and actual source editor lifecycle PASS; remote CMS host/database/config/secret/editor identity and deployment lifecycle are NOT established. One-off local CMS→static build demonstrates integration only; it does not establish an always-on remote editor or automatic public content refresh. Do not describe the full CMS migration as deployed when only the static artifact is promoted.
