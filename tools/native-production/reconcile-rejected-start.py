"""Installer-only retirement of one independently attested AWS-rejected start."""
import hashlib,json,os,pathlib,re,stat
ACCOUNT='507071832009';PIPELINE='smoothhiring-website-production'
BASE=pathlib.Path('/opt/resource-cms/shared/production-bridge')
ATTESTATION=BASE/'rejected-start-attestation.json'
def require(ok,reason):
 if not ok:raise ValueError(reason)
def sha(raw):return hashlib.sha256(raw).hexdigest()
def canonical(value):return json.dumps(value,sort_keys=True,separators=(',',':')).encode()
def validate(raw,a):
 s=json.loads(raw);request=s.get('request',{});ct=a.get('cloudTrail',{});pipeline=a.get('pipeline',{})
 require(a.get('version')=='native-cms-rejected-start.v1'and a.get('account')==ACCOUNT and a.get('pipelineName')==PIPELINE,'ATTESTATION_TARGET_MISMATCH')
 require(s.get('phase')=='starting'and not s.get('executionId')and a.get('stateSHA256')==sha(raw)and a.get('requestSHA256')==sha(canonical(request)),'EXACT_REJECTED_INTENT_REQUIRED')
 for field in ['contentKey','sourceCommit','inputVersion']:require(a.get(field)==s.get(field)and bool(s.get(field)),'INTENT_IDENTITY_MISMATCH')
 require(request.get('name')==PIPELINE and request.get('clientRequestToken')==s.get('contentKey')==a.get('clientRequestToken')and bool(re.fullmatch('[a-f0-9]{64}',s['contentKey'])),'REQUEST_TOKEN_MISMATCH')
 require(ct.get('eventName')=='StartPipelineExecution'and ct.get('eventSource')=='codepipeline.amazonaws.com'and ct.get('errorCode')=='ValidationException'and ct.get('errorMessage')=='Source revisions can only be used with V2 pipelines.'and 'responseElements'in ct and ct['responseElements']is None and a.get('executionNotCreated')is True,'EXPLICIT_AWS_REJECTION_REQUIRED')
 require(ct.get('requestParameters')==request and ct.get('principalArn','').startswith('arn:aws:sts::'+ACCOUNT+':assumed-role/cms-production-snapshot-producer/')and bool(re.fullmatch('[a-f0-9-]{36}',ct.get('eventId','')))and bool(re.fullmatch('[a-f0-9]{64}',ct.get('eventSHA256','')))and isinstance(ct.get('eventTime'),str)and bool(ct['eventTime']),'CLOUDTRAIL_PROOF_MISMATCH')
 require(pipeline.get('name')==PIPELINE and pipeline.get('type')=='V2'and bool(re.fullmatch('[a-f0-9]{64}',pipeline.get('configurationSHA256',''))),'REVIEWED_V2_PIPELINE_REQUIRED')
 revisions=request.get('sourceRevisions',[])
 require(len(revisions)==2 and sum(x.get('revisionType')=='COMMIT_ID'and x.get('revisionValue')==s['sourceCommit']for x in revisions)==1 and sum(x.get('revisionType')=='S3_OBJECT_VERSION_ID'and x.get('revisionValue')==s['inputVersion']for x in revisions)==1,'EXACT_TWO_SOURCE_PINS_REQUIRED')
 return s
def sync(directory):
 fd=os.open(directory,os.O_RDONLY|os.O_DIRECTORY)
 try:os.fsync(fd)
 finally:os.close(fd)
def exclusive(file,raw):
 fd=os.open(file,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
 with os.fdopen(fd,'wb')as f:f.write(raw);f.flush();os.fsync(f.fileno())
 sync(file.parent)
def reconcile(state_file,attestation=ATTESTATION):
 require(os.geteuid()==0,'INSTALLER_ROOT_REQUIRED')
 if not attestation.exists():return {'state':'NO_REJECTION_ATTESTATION'}
 info=attestation.lstat();require(stat.S_ISREG(info.st_mode)and info.st_uid==0 and stat.S_IMODE(info.st_mode)==0o600,'ROOT_PRIVATE_ATTESTATION_REQUIRED')
 require(state_file.is_file()and not state_file.is_symlink(),'EXISTING_INTENT_REQUIRED')
 require(state_file.stat().st_size<=1000000 and info.st_size<=200000,'BOUNDED_RECONCILIATION_INPUT_REQUIRED')
 raw=state_file.read_bytes();proof=attestation.read_bytes();a=json.loads(proof);validate(raw,a)
 # Fresh root-created directory is the one-time guard. Existing directory means
 # a previous/partial attempt: preserve everything and require reconciliation.
 archive=BASE/('rejected-start-'+sha(raw));archive.mkdir(mode=0o700);sync(BASE)
 exclusive(archive/'state.original.json',raw);exclusive(archive/'attestation.original.json',proof)
 exclusive(archive/'prepared.json',canonical({'state':'VALIDATED_REJECTION_BEFORE_RETIRE','stateSHA256':sha(raw),'attestationSHA256':sha(proof)}))
 require(state_file.read_bytes()==raw,'INTENT_CHANGED_BEFORE_RETIRE')
 state_file.unlink();sync(state_file.parent)
 exclusive(archive/'consumed.json',canonical({'state':'EXACT_REJECTED_INTENT_RETIRED','stateSHA256':sha(raw),'attestationSHA256':sha(proof),'cloudTrailEventId':a['cloudTrail']['eventId']}))
 require(attestation.read_bytes()==proof,'ATTESTATION_CHANGED_BEFORE_CONSUME')
 attestation.unlink();sync(BASE)
 return {'state':'EXACT_REJECTED_INTENT_RETIRED','stateSHA256':sha(raw),'receipt':str(archive),'noExecutionCreated':True}
