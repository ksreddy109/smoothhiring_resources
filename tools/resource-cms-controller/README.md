# Staging resource CMS controller

This controller runs only on the existing resource CMS staging host. It reuses W3's immutable resource-only CodeBuild source and publisher service; it does not contain a website publisher or accept commands from CMS content.

- Native CMS: `https://resources-cms-staging.smoothhiring.com/admin`; administrator `sam@smoothhiring.com`, no invitation email.
- Native published API: `/api/resource-pages`; full pagination, published records only. Drafts, source import lineage and worker token stay private.
- Worker API: `http://127.0.0.1:3002/api/resource-publications`; worker endpoints are blocked by nginx on public HTTPS.
- Dedicated PostgreSQL staging database `resource_cms`, login `resource_cms_service`, verified AWS RDS TLS; remote schema push disabled. Never run these migrations against native ATS databases.
- Native migrations: `20261207_220550_resource_cms_initial`, `20261208_005241_resource_publication_queue`.

CMS publish/unpublish/delete hooks and their outbox rows share Payload's native transaction. Draft saves create no publication job. The global queue has one atomic renewable lease, coalesced cutoff, persisted old paths for withdrawals, and durable build intent/observed ID. Later edits cannot be acknowledged by an older build. Unknown build/release outcomes require authenticated operator reconciliation. A failed outbox insert rolls back native publication/deletion.

The host's private `/opt/resource-cms/shared/source-config.json` pins project, artifact-only role, ZIP key/VersionId/SHA256 and source commit. `StartBuild` always supplies the role override and resource-only buildspec; inherited legacy release URL/token are explicitly blank. CodeBuild receives no private CMS token, database credentials or editor identity. It produces immutable private artifacts, not website writes. Build and queue timeouts are 30/10 minutes; one active lease, at most eight failed attempts. Actual AWS billing is not inferred from test counts.

Installation creates no enabled controller daemon. The actual CodeBuild/release cycle is NOT_RUN while the network decision remains pending. Private state is /opt/resource-cms/state/controller-state.json, writable only by the service UID. For the first controlled build, after W3 has completed the serialized UI release and supplied final source:

```sh
sudo -u resourcecms python3 /opt/resource-cms/shared/run-controller.py --once
```

This stops at `built_for_review`, retaining the observed build ID in the database and private state file. After Product/W3 review and resource-write reservation handoff, a controlled release uses `--once --release`; a resumed claim reuses the observed build rather than starting another. Unattended release must remain disabled until the controlled edit/publication and restoration cycles pass. Normal shutdown does not clear another worker's lease or publisher lock.

W3's fixed `deploy.mjs` checks lease, CMS revision and artifact receipt before scoped versioned S3 publication, then CloudFront completion/readback. The controller calls `/complete` only after exit0 and a matching published receipt. Explicit withdrawal events are the sole source of potential deletions; an empty or failed CMS read cannot authorize deletion. W3's S3 recovery journal/exclusive lock must be reconciled after unknown outcomes; do not force-unlock on elapsed time.

Local owner-login delivery and backups are mode0600; hosted service configuration is root:resourcecms0640. Secrets are private files and AWS Standard SecureString parameters `/smoothhiring/staging/resource-cms/runtime` and `/smoothhiring/staging/resource-cms/administrator`. No secret values belong in source, logs, build environment or screenshots. Native admin sessions must be verified through HTTPS. Password changes use native authenticated CMS administration; never automatically send an invitation.

Recovery evidence and exact owned helpers are under `/Users/keth/Documents/Codex/2026-12-05/wo/outputs/resource-cms/hosting`. The dedicated database backup was restored to an owned local PostgreSQL18.6 verification target and removed after counts were verified. Restore only to a fresh dedicated database; preserve Payload secret and media directory. Keep previous source release/symlink for rollback, and restart only `resource-cms.service`. Website rollback belongs to W3's versioned publisher.

The cloud security group still has endpoint-specific HTTPS egress and staging-RDS-only5432. A private exact-host CONNECT proxy and persistent root-owned OUTPUT filter are installed; new direct HTTPS is rejected while all52prior permitted destinations are retained. The proxy uses normal DNS, rejects nonpublic resolved addresses, and has6boundary tests. Native Node22 HTTPS-agent proxy configuration plus environment proxy support passed actual SDK S3 GetObject/version/hash and fetch(v2)/loopback-CMS readback. No DNS pins or TLS verification bypass remain. A proposed cloudTCP443 0.0.0.0/0 envelope was rejected by automatic approval review even with the host controls; it was NOT applied. Explicit human decision is pending in NETWORK_DECISION_PACKET.json. Do not start the controller or bypass the rejection. The only actual existing VPC endpoint is the S3 gateway; no STS/CodeBuild/CloudFront interface endpoint exists and none was purchased. Stop/start public-IP/DNS changes require operational maintenance. SSM management registration is not currently proven; verified EC2 Instance Connect SSH is the management route. Do not shut down unrelated host services, replace system Node, reuse production compute, or reactivate the Codex logger.
