"""Shared-authoring production protocol. Pure functions: importing never writes AWS or CMS."""
import copy, hashlib, json, re
ACCOUNT='507071832009'
PIPELINE='smoothhiring-website-production'
BUCKET='smoothhiring-codepipeline-artifacts-507071832009'
INPUT_KEY='production-website-snapshots/pipeline-input/current.zip'
HEX40=re.compile(r'^[a-f0-9]{40}$');HEX64=re.compile(r'^[a-f0-9]{64}$')
def require(ok,reason):
 if not ok:raise ValueError(reason)
def digest(value):return hashlib.sha256(json.dumps(value,separators=(',',':'),ensure_ascii=False).encode()).hexdigest()
def validate_pipeline(p):
 require(p['name']==PIPELINE and p.get('pipelineType','V1')=='V1','PIPELINE_TARGET_MISMATCH')
 sources=[a for s in p['stages']for a in s['actions']if a['actionTypeId']['category']=='Source']
 git=[a for a in sources if a['actionTypeId']['provider']=='CodeStarSourceConnection']
 pin=[a for a in sources if a['name']=='ProductionSnapshotSource']
 require(len(git)==1 and len(pin)==1,'TWO_REVIEWED_SOURCES_REQUIRED')
 require(git[0]['configuration'].get('FullRepositoryId')=='KetSoftware/smoothhiring-website'and git[0]['configuration'].get('BranchName')=='production','CODE_SOURCE_MISMATCH')
 require(pin[0]['actionTypeId']['provider']=='S3'and pin[0]['configuration'].get('S3Bucket')==BUCKET and pin[0]['configuration'].get('S3ObjectKey')==INPUT_KEY and pin[0]['configuration'].get('PollForSourceChanges')=='false'and pin[0]['configuration'].get('AllowOverrideForS3ObjectKey','false')=='false','SNAPSHOT_SOURCE_MISMATCH')
 for stage,project in [('Build','smoothhiring-website-production-artifact'),('Deploy','smoothhiring-website-production-deploy')]:
  actions=[a for st in p['stages']if st['name']==stage for a in st['actions']if a['actionTypeId']['provider']=='CodeBuild']
  require(len(actions)==1,'NORMAL_BUILD_DEPLOY_REQUIRED');a=actions[0]
  require(a['configuration'].get('ProjectName')==project and a['configuration'].get('PrimarySource')=='SourceArtifact'and {'SourceArtifact','ProductionSnapshotInput'}.issubset({x['name']for x in a.get('inputArtifacts',[])}),'SECONDARY_INPUT_WIRING_REQUIRED')
 return git[0]['name'],pin[0]['name']
def native_event_pair(statuses):
 # Native Publish is the approval. Do not wait for the independent v2 upload/CDN.
 result={}
 for scope in ['pages','resources']:
  s=statuses[scope];latest=s.get('latestRevision')
  require(isinstance(latest,int)and latest>0 and s.get('state')in ['idle','pending','building','releasing','completed','attention','retry','failed'],'NATIVE_EVENT_UNAVAILABLE')
  result[scope]=latest
 return result
def content_key(source,revisions):
 require(bool(HEX40.fullmatch(source or ''))and set(revisions)=={'pages','home','navigation','resources'}and all(HEX64.fullmatch(v or '')for v in revisions.values()),'INVALID_CONTENT_IDENTITY')
 return digest({'version':'native-cms-content.v1','sourceCommit':source,'revisions':{k:revisions[k]for k in ['pages','home','navigation','resources']}})
def start_request(pipeline,source,input_version,key):
 git,pins=validate_pipeline(pipeline)
 require(bool(HEX40.fullmatch(source or ''))and bool(HEX64.fullmatch(key or ''))and isinstance(input_version,str)and bool(re.fullmatch(r'[A-Za-z0-9._-]{1,1024}',input_version)),'IMMUTABLE_SOURCE_PINS_REQUIRED')
 return {'name':PIPELINE,'clientRequestToken':key,'sourceRevisions':[{'actionName':git,'revisionType':'COMMIT_ID','revisionValue':source},{'actionName':pins,'revisionType':'S3_OBJECT_VERSION_ID','revisionValue':input_version}]}
def snapshot_input(manifest,descriptor,native,source_policy):
 require(manifest.get('version')=='website-production-snapshot.v1'and manifest.get('reviewed')is True and manifest.get('target')=='https://smoothhiring.com','UNAPPROVED_SNAPSHOT')
 source=manifest.get('sourceCommit');content_key(source,manifest.get('revisions',{}));key=digest({'version':'website-production-release.v1','sourceCommit':source,'snapshotManifestSHA256':descriptor.get('sha256')})
 require(source_policy.get('approved')is True and source_policy.get('sourceCommit')==source and source_policy.get('repository')=='KetSoftware/smoothhiring-website'and source_policy.get('branch')=='production','SOURCE_POLICY_MISMATCH')
 require(descriptor.get('key','').startswith('production-website-snapshots/')and '..'not in descriptor['key'].split('/')and descriptor.get('versionId')and HEX64.fullmatch(descriptor.get('sha256','')),'SNAPSHOT_DESCRIPTOR_UNPINNED')
 require(set(manifest.get('files',{}))=={'release','pages','home','navigation','resources'},'FIVE_FULL_FILES_REQUIRED')
 for f in manifest['files'].values():require(f.get('versionId')and HEX64.fullmatch(f.get('sha256','')),'SNAPSHOT_FILE_UNPINNED')
 return {'version':'native-cms-pipeline-input.v1','target':'https://smoothhiring.com','sourceCommit':source,'contentKey':key,'nativeRevisions':native_event_pair(native),'snapshotManifest':copy.deepcopy(descriptor),'sourcePolicy':{'key':source_policy['key'],'versionId':source_policy['versionId'],'sha256':source_policy['sha256']}}
def next_action(state,key,pipeline_status=None,delivery=None):
 """Unknown start/delivery never creates another execution. Reconciliation is explicit."""
 if not state:return 'record-intent-before-start'
 require(state.get('contentKey')==key,'IN_FLIGHT_CONTENT_CHANGED')
 if state['phase']=='completed':return 'deduplicated'
 if state['phase']=='starting'and not state.get('executionId'):return 'attention-start-outcome-unknown'
 if state['phase']=='running':
  require(state.get('executionId'),'EXECUTION_ID_REQUIRED')
  if pipeline_status in ['InProgress','Stopping']:return 'poll-same-execution'
  if pipeline_status=='Succeeded':return 'complete'if delivery and delivery.get('releaseId')==state['contentKey']and delivery.get('snapshotManifestSHA256')==state['snapshotManifestSHA256']and delivery.get('sourceCommit')==state['sourceCommit']else'attention-delivery-unconfirmed'
  return 'failed-existing-execution'
 return 'attention-reconciliation-required'
def newer_publication_handoff(state,key,pipeline_status):
 """Only a distinct, already HEAD-pinned publication may follow a known terminal run."""
 return bool(state and state.get('phase')=='running' and state.get('executionId') and state.get('contentKey')!=key and HEX64.fullmatch(key or '') and state.get('latestInputContentKey')==key and state.get('latestInputVersion') and state.get('latestInputVersion')!='null' and pipeline_status in ['Failed','Stopped','Superseded'])
def patch_pipeline(p):
 """Offline candidate only. E2 applies after reviewing the complete pipeline/plan transport."""
 p=copy.deepcopy(p);require(p['name']==PIPELINE and p.get('pipelineType','V1')=='V1','PIPELINE_TARGET_MISMATCH')
 source=next(s for s in p['stages']if any(a['actionTypeId']['category']=='Source'for a in s['actions']))
 require(not any(a['name']=='ProductionSnapshotSource'for a in source['actions']),'ALREADY_PATCHED')
 source['actions'].append({'name':'ProductionSnapshotSource','actionTypeId':{'category':'Source','owner':'AWS','provider':'S3','version':'1'},'runOrder':1,'configuration':{'S3Bucket':BUCKET,'S3ObjectKey':INPUT_KEY,'PollForSourceChanges':'false','AllowOverrideForS3ObjectKey':'false'},'outputArtifacts':[{'name':'ProductionSnapshotInput'}],'inputArtifacts':[]})
 for stage,project in [('Build','smoothhiring-website-production-artifact'),('Deploy','smoothhiring-website-production-deploy')]:
  actions=[a for st in p['stages']if st['name']==stage for a in st['actions']if a['actionTypeId']['provider']=='CodeBuild']
  require(len(actions)==1,'NORMAL_BUILD_DEPLOY_REQUIRED');a=actions[0]
  require(a['configuration'].get('ProjectName')==project and a['configuration'].get('PrimarySource')=='SourceArtifact','NORMAL_PRIMARY_SOURCE_MISMATCH')
  a.setdefault('inputArtifacts',[]).append({'name':'ProductionSnapshotInput'})
 validate_pipeline(p)
 return p
