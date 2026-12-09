# Shared authoring → normal production publication

Candidate implementation, not a live-production commissioning receipt. E2 owns AWS review/application; W3 owns the matching normal website adapter. Keep this out of the frozen first website release. No new CMS server or database is required.

The existing editor at `https://resources-cms-staging.smoothhiring.com/admin` becomes the deliberately shared marketing authoring service. Its native release `/opt/resource-cms/releases/031a7977b31d5f34` remains unchanged. `apps/cms` source admission checks every tracked source file against the deployed version. The name of the hostname does not select the publishing target. Drafts, versions, users and media remain in the existing `resource_cms` authoring database. There is no content import, fixture copy or production application DB binding. The observer cannot Publish or claim the v2 queues.

## Ordinary operation

1. Editor Save Draft and private Preview stay separate from Publish. A normal Publish commits native content and an ordinary publication event.
2. `website-production-bridge.service` polls only two queue metadata tables through a dedicated read-only TLS login. It does not wait for independent v2 upload/CDN completion.
3. Normal website source CI publishes a protected approved-source registry and versioned bundle of its exact official DTO readers and base release. The bridge reads that source policy, captures all published pages/Home/navigation/resources, performs a second semantic revision read, and uploads five immutable version-pinned objects plus a manifest. No drafts or user records are exported.
4. The bridge writes a versioned ZIP at the fixed pipeline-input key. It records a durable intent before starting the existing V1 `smoothhiring-website-production` pipeline with both the Git COMMIT_ID and S3_OBJECT_VERSION_ID pinned. No UpdateProject, StartBuild override or per-edit agent export/config step exists.
5. The normal Build consumes `ProductionSnapshotInput`, verifies all hashes/source/revisions and builds the artifact. The matching reviewed website Deploy policy derives and persists its own immutable plan after positive Build. It retains target/CF/origin-secret protections, conditional state ownership, waits, public checks and rollback.
6. Immediately before traffic, normal Deploy must HEAD the fixed snapshot-input key and require its VersionId to equal the execution's Source pin. It must also recheck approved-source policy and full published native authority. A newer Publish advances input HEAD even while an older run is active, preventing older content from winning.
7. The bridge polls the same execution. Pipeline success alone is insufficient: production current-state source, snapshot manifest SHA and release identity must all match. Unknown Start outcome stops for reconciliation, never blindly creates another execution. Failed delivery preserves the existing receipt/rollback authority.

## Mandatory website-side contract (W3)

Implement `native-cms-plan-policy.v1` in a subsequent normal source release, not the initial explicit-plan release. Build/Deploy must consume the V1 secondary artifact through `input-env.mjs` (or exact equivalent) while preserving Git as PrimarySource. Do not copy initial static plan environment pins to later publications. Derive the plan from the actual artifact review SHA, source, snapshot, reviewed fixed-target policy, fresh baseline/current-state and current protected configuration. Persist plan and prior artifact/snapshot references for deterministic rollback. Keep all existing CAS, invalidation waits and public verification; do not turn an unapproved plan into approved by overriding a flag.

Normal source CI must write `production-website-state/approved-source.json`, with approved=true, repository `KetSoftware/smoothhiring-website`, branch `production`, exact merge sourceCommit, versioned readerBundle descriptor, five readerFiles SHA values, releaseSHA256 and reviewed requiredPaths. Bundle members are exactly `pages-core.mjs`, `home-core.mjs`, `navigation-core.mjs`, `core.mjs`, `cms-json.mjs`, `release.json`. Producer can GET this policy but cannot write it. Registry changes require normal reviewed source promotion. The production adapter must validate actual full published DTO authority, not trust only supplied contentRevision labels.

## E2 infrastructure/configuration review and commands

These are proposed exact resources; none is created by this source packet.

* Existing host `i-0c08c9b008d5d223e`; existing native CMS, preview, contact/chat and both v2 consumers remain untouched.
* System UID/group `cmsprodbridge`, private config `/opt/resource-cms/shared/production-bridge/bridge.json`; fixed AWS CLI `/usr/bin/aws` was confirmed root-owned0755 on the actual host (systemd245); isolated writable state `/opt/resource-cms/state/production-bridge`. It must not read `shared/environment.json`, worker tokens, app DB passwords or Payload secret. Verify parent traversal and run the observer/capture preflight under the actual UID.
* Apply reviewed `observer-grants.sql` on authoring `resource_cms`, using the existing authorized owner route. Privately provision a random SCRAM login password and mode0600 password file. Validate no unsafe existing role memberships or explicit write grants. Preserve existing PUBLIC ACLs; document any inherited effective CREATE exception rather than revoking shared privileges.
* Proposed assumed role `cms-production-snapshot-producer`, minimum permissions in `producer-policy.json`. Exact control-plane readback identifies existing instance role `arn:aws:iam::507071832009:role/smoothhiring-node-staging`. Proposed `producer-trust.json` trusts only that principal; `instance-role-assume-only.json` adds only AssumeRole for the new producer role. The bridge never receives the broad instance credentials. Root-only `refresh-credentials.py` clears ambient keys/profile/web identity, uses the clean instance chain to call only regional STS through the existing proxy, and writes15-minute credentials atomically to root-owned0640 group-readable files in `/run/smoothhiring-cms-producer` (0750). A240-second timer refreshes early. Bridge AWS_EC2_METADATA_DISABLED=true and systemd denies both169.254.169.254/32 andfd00:ec2::254/128. Its loop rejects expired/unavailable session metadata before capture/dispatch; STS itself enforces expiry. E2 must verify the actual kernel/cgroup-enforced negative IMDS probe before enabling; an environment flag alone does not prove isolation. No shared firewall or proxy restart is part of this candidate.
* Existing approved proxy3199 may need exact `codepipeline.us-east-1.amazonaws.com`; observer UID needs only the verified authoring RDS endpoint5432 and approved CA. It does not need IMDS; only the root broker uses it. No broad egress, new SG or capacity is implied.
* Proposed normal CodeDeploy application `SmoothhiringNativeCMS`, group `shared-authoring`, exact single existing host selection. Verify installed agent and existing service role before use. No ASG/API production group reuse. GitHub OIDC `gh-smoothhiring-cms-authoring` restricts subject to `repo:ksreddy109/smoothhiring_resources:ref:refs/heads/main`, audience sts.amazonaws.com, and only its immutable artifact prefix and named CodeDeploy target.
* Set repo environment `cms-production` and variable `CMS_PRODUCTION_TARGET=shared-authoring-v1`. New normal main workflow builds a locked artifact and waits for CodeDeploy success. The legacy main-triggered export is made manual-only in the SAME source merge; do not trigger it independently.

Offline review commands (no AWS mutation):

```sh
python3 -B -m unittest discover -s tools/native-production -p 'test_*.py'
npm ci --prefix tools/native-production --ignore-scripts --no-audit --no-fund
python3 tools/native-production/pipeline-patch.py pipeline-before.json pipeline-candidate.json
python3 tools/native-production/build-artifact.py /tmp/reviewed-native-cms-bridge
```

`pipeline-patch.py` adds the versioned Source plus both normal Build/Deploy secondary inputs, preserving SourceArtifact as PrimarySource and the existing SiteArtifact/DeployReceipt flow. It is validated against the actual read-only current V1 pipeline shape. E2 must review these with W3's adapter, source polling/EventBridge settings, least-privilege pipeline reads and actual Deploy-role permissions. Do not apply a partial patch as a working connection. AWS V1 supports SourceRevisionOverride COMMIT_ID and S3_OBJECT_VERSION_ID; it does not need V2 execution variables: https://docs.aws.amazon.com/codepipeline/latest/APIReference/API_SourceRevisionOverride.html . S3 source polling and object-key override are disabled: https://docs.aws.amazon.com/codepipeline/latest/userguide/action-reference-S3.html .

`bridge.example.json` is disabled. E2 binds exact private paths, scoped root-broker STS configuration and website policy capabilities through normal reviewed configuration. Do not enable merely because a string says a policy exists. Review actual deployed adapter source/tests and target before setting enabled=true. Initial commissioning can use one same-approved-content normal Publish; its exact bytes remain publicly unchanged. Record event IDs, snapshot hashes/versions, source commit, one execution ID, plan/traffic fence, actual public receipt and consumer health. No new visible copy, customer inquiries or provider requests are needed.

## Status, rollback and remaining work

Local `dispatch.json` is the operational status: starting/running/completed, exact execution/source/content pins and latest input version. Journal emits attention for capture/permissions/failure; unknown starts require matching AWS execution reconciliation. Keep original receipt and input versions. A failed pipeline must not be relabeled complete. Source software deploys are not superseded by automatic content execution.

Bridge CodeDeploy changes only its own current symlink and three bridge/credential units and rolls back prior unit/running/enabled state on failure; no CMS/API restart. Stop only this service to pause production propagation; existing editor and v2 consumers continue. Revert the normal source release and restore previous private bridge profile for source rollback. Production site rollback remains the normal website Deploy's verified prior-artifact plan, never an ad hoc bucket sync.

Before live enable: E2 verifies IAM/UID isolation, observer grants and real TLS, exact V1 two-source+Build/Deploy wiring; W3 supplies the normal auto-plan/authority/HEAD-fence adapter and registry publisher; normal CMS branch CI deploys the reviewed artifact; then capture the one idempotent end-to-end production proof. Until these pass this candidate is NOT a completed production CMS connection.

Validation: nine Python protocol cases, six credential isolation/atomic-write/failure cases and three actual Node subprocess input-adapter cases pass; all Python files compile, all runtime Node modules parse, locked npm ci installs14 packages, and the isolated build-artifact/admitted-native-source check passes. Workflow YAML is parsed separately; production AWS/DB installation and end-to-end commissioning are not yet run.

No new EC2/RDS capacity is proposed. Each content version uses roughly the current46MB JSON snapshot plus existing normal build/storage requests. No purchase or paid provider test is part of commissioning.
