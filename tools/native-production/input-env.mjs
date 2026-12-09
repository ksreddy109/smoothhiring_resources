/** Normal Build input adapter for the V1 secondary Source artifact; no shell evaluation. */
import fs from 'node:fs';import path from 'node:path';import{spawnSync}from'node:child_process';
const inputRoot=process.env.CODEBUILD_SRC_DIR_ProductionSnapshotInput;
if(!inputRoot||!path.isAbsolute(inputRoot))throw Error('Version-pinned secondary snapshot artifact required');
const v=JSON.parse(fs.readFileSync(path.join(inputRoot,'production-snapshot-input.json'),'utf8'));
if(v.version!=='native-cms-pipeline-input.v1'||v.target!=='https://smoothhiring.com'||v.sourceCommit!==process.env.CODEBUILD_RESOLVED_SOURCE_VERSION||!/^[a-f0-9]{64}$/.test(v.contentKey||''))throw Error('Source/snapshot execution mismatch');
const p=v.snapshotManifest;if(!/^production-website-snapshots\/[A-Za-z0-9._/-]+$/.test(p?.key||'')||p.key.split('/').includes('..')||!/^[A-Za-z0-9._-]{1,1024}$/.test(p?.versionId||'')||!/^[a-f0-9]{64}$/.test(p?.sha256||''))throw Error('Unversioned snapshot descriptor');
const env={...process.env,PRODUCTION_SNAPSHOT_MANIFEST_KEY:p.key,PRODUCTION_SNAPSHOT_MANIFEST_VERSION:p.versionId,PRODUCTION_SNAPSHOT_MANIFEST_SHA256:p.sha256,PRODUCTION_SOURCE_COMMIT:v.sourceCommit};
const args=process.argv.slice(2);if(!args.length)throw Error('Explicit normal build command required');const r=spawnSync(process.execPath,args,{env,stdio:'inherit'});if(r.error)throw r.error;process.exit(r.status??1);
