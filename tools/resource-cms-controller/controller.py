#!/usr/bin/env python3
"""Private host-only controller. Website build/deploy is W3's pinned publisher, never CMS content."""
import argparse, hashlib, json, os, pathlib, subprocess, threading, time, urllib.request, urllib.error, re
class Worker:
 def __init__(self, config_path):
  self.config=json.loads(pathlib.Path(config_path).read_text());self.c=self.config
  assert self.c['projectName']=='smoothhiring-web-staging'
  assert self.c['serviceRoleOverride']=='arn:aws:iam::507071832009:role/smoothhiring-resource-build-staging'
  self.scope=self.c.get('publicationScope','resources');assert self.scope in ['resources','home','pages']
  assert self.c['sourceTypeOverride']=='S3' and self.c['buildspecOverride']==('buildspec.resources.yml' if self.scope=='resources' else 'buildspec.home.yml' if self.scope=='home' else 'buildspec.pages.yml')
  assert self.c['sourceLocationOverride'].startswith('smoothhiring-codepipeline-artifacts-507071832009/resource-publications/source/')
  assert len(self.c['sourceCommit'])==40 and len(self.c['sourcePackageSha256'])==64 and self.c['sourceVersion']
  self.token=os.environ['RESOURCE_PUBLICATION_WORKER_TOKEN' if self.scope=='resources' else 'WEBSITE_PAGE_PUBLICATION_WORKER_TOKEN'];self.api='http://127.0.0.1:3002/api/'+('resource-publications' if self.scope=='resources' else 'website-page-publications')
  self.state=pathlib.Path('/opt/resource-cms/state/controller-state.json' if self.scope=='resources' else '/opt/resource-cms/state/controller-'+self.scope+'-state.json');self.stop=threading.Event();self.lost=threading.Event();self.proc=None;self.lease={}
 def save(self,value):
  temp=self.state.with_suffix('.tmp');fd=os.open(temp,os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600)
  with os.fdopen(fd,'w') as f:json.dump(value,f);f.flush();os.fsync(f.fileno())
  os.replace(temp,self.state)
 def delivery_diagnostic(self,output,error,returncode):
  # Keep failed child evidence private and bounded; never lose the actual error
  # behind DELIVERY_UNKNOWN or copy worker credentials into the diagnostic.
  def clean(value):
   value=str(value or '')
   for secret in [self.token,self.lease.get('leaseToken','')]:
    if secret:value=value.replace(secret,'[REDACTED]')
   value=re.sub(r'(?i)(Bearer|JWT)\s+[A-Za-z0-9._~+/=-]+',r'\1 [REDACTED]',value)
   return value[-8192:]
  target=self.state.with_name(self.state.stem+'-delivery.private.json')
  value={'returncode':returncode,'stdoutTail':clean(output),'stderrTail':clean(error)}
  encoded=json.dumps(value).encode();temporary=target.with_suffix('.tmp')
  fd=os.open(temporary,os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600)
  with os.fdopen(fd,'wb') as handle:handle.write(encoded);handle.flush();os.fsync(handle.fileno())
  os.replace(temporary,target)
  self.delivery_evidence={'path':str(target),'sha256':hashlib.sha256(encoded).hexdigest(),'returncode':returncode}
 def api_call(self,action,data):
  request=urllib.request.Request(self.api+'/'+action,data=json.dumps(data).encode(),headers={'Authorization':'Bearer '+self.token,'Content-Type':'application/json'},method='POST')
  try:
   with urllib.request.urlopen(request,timeout=20) as r:return json.load(r)
  except urllib.error.HTTPError as error:
   try:code=json.loads(error.read(4096)).get('error','')
   except Exception:code=''
   raise RuntimeError('CMS_'+code if isinstance(code,str) and re.fullmatch('[A-Z_]{1,80}',code) else 'CMS_HTTP_'+str(error.code)) from None
 def leased(self,action,**kw):return self.api_call(action,{**self.lease,**kw})
 def aws(self,*args,request=None):
  cmd=['aws',*args,'--region','us-east-1','--output','json']
  if request is not None:
   # No secret is present in build intent. stdin prevents command-line expansion.
   cmd+=['--cli-input-json',json.dumps(request)]
  r=subprocess.run(cmd,capture_output=True,text=True,timeout=90)
  if r.returncode:raise RuntimeError('AWS_OPERATION_FAILED:'+args[0]+':'+args[1])
  return json.loads(r.stdout)
 def renew(self):
  while not self.stop.wait(30):
   try:self.leased('renew',leaseSeconds=180)
   except Exception:
    self.lost.set()
    if self.proc is not None:self.proc.terminate()
    return
 def check(self):
  if self.lost.is_set():raise RuntimeError('LEASE_LOST')
  if self.leased('check')['state']!='current':raise RuntimeError('STALE_REVISION')
 def run(self):
  self.delivery_evidence=None
  # A different scope may have stopped for reconciliation while retaining the
  # shared S3 lock. Wait before claiming a queue or paying for another build.
  # Promotion still acquires the authoritative conditional lock afterwards.
  lock_read=subprocess.run(['aws','s3','cp','s3://smoothhiring-codepipeline-artifacts-507071832009/resource-publications/publisher.lock','-','--only-show-errors','--region','us-east-1'],capture_output=True,text=True,timeout=30)
  if lock_read.returncode:raise RuntimeError('PUBLICATION_LOCK_READ_UNAVAILABLE')
  if len(lock_read.stdout)>4096:raise RuntimeError('PUBLICATION_LOCK_INVALID')
  try:publication_lock=json.loads(lock_read.stdout)
  except (ValueError,TypeError):raise RuntimeError('PUBLICATION_LOCK_INVALID') from None
  if not isinstance(publication_lock,dict) or type(publication_lock.get('version')) is not int or publication_lock['version']!=1 or type(publication_lock.get('released')) is not bool:raise RuntimeError('PUBLICATION_LOCK_INVALID')
  if publication_lock['released'] is not True:return {'state':'waiting_publication_lock'}
  claim=self.api_call('claim',{'workerId':'resource-cms-staging-controller' if self.scope=='resources' else self.scope+'-cms-staging-controller','leaseSeconds':180,'buildScope':self.scope+'-only'})
  if claim['state']!='claimed':return {'state':claim['state']}
  if claim.get('target')!='v2' or claim.get('buildScope')!=self.scope+'-only':raise RuntimeError('PUBLICATION_SCOPE_MISMATCH')
  self.lease={k:claim[k] for k in ['revision','leaseToken']};self.save({'phase':'claimed',**self.lease})
  thread=threading.Thread(target=self.renew,daemon=True);thread.start();phase='claimed';build_id=claim.get('resumeBuildId')
  try:
   self.check()
   token=hashlib.sha256(((self.scope if self.scope!='resources' else '')+str(claim['revision'])+self.c['sourceVersion']+self.c['sourcePackageSha256']).encode()).hexdigest()
   intent={'sourceArtifact':self.c['sourceLocationOverride'],'sourceVersion':self.c['sourceVersion'],'sourceCommit':self.c['sourceCommit'],'sourcePackageSha256':self.c['sourcePackageSha256'],'idempotencyToken':token}
   if build_id and any(claim.get('buildIntent',{}).get(k)!=v for k,v in intent.items()):raise RuntimeError('DELIVERY_UNKNOWN')
   if not build_id:
    self.leased('record-build-intent',**intent);phase='start_unknown';self.save({'phase':phase,**self.lease,'intent':intent})
    environment=[{'name':k,'value':str(v),'type':'PLAINTEXT'} for k,v in self.c['buildEnvironment'].items() if k not in ['RESOURCE_PUBLICATION_JOB_ID','RESOURCE_PUBLICATION_SCOPE']]
    environment.append({'name':'RESOURCE_PUBLICATION_SCOPE','value':self.scope,'type':'PLAINTEXT'})
    environment.append({'name':'RESOURCE_PUBLICATION_JOB_ID','value':str(claim['revision']),'type':'PLAINTEXT'})
    environment.extend([{'name':'WEBSITE_RELEASE_TOKEN','value':'','type':'PLAINTEXT'},{'name':'WEBSITE_RELEASE_URL','value':'','type':'PLAINTEXT'}])
    request={k:self.c[k] for k in ['projectName','sourceTypeOverride','sourceLocationOverride','sourceVersion','buildspecOverride','serviceRoleOverride','artifactsOverride','cacheOverride']}
    request.update(idempotencyToken=token,environmentVariablesOverride=environment,timeoutInMinutesOverride=30,queuedTimeoutInMinutesOverride=10)
    build_id=self.aws('codebuild','start-build',request=request)['build']['id']
    self.save({'phase':'build_observed',**self.lease,'buildId':build_id,'intent':intent})
    self.leased('record-build',buildId=build_id)
   phase='building';self.save({'phase':phase,**self.lease,'buildId':build_id})
   deadline=time.monotonic()+2400
   while time.monotonic()<deadline:
    self.check()
    try:builds=self.aws('codebuild','batch-get-builds','--ids',build_id)['builds']
    except Exception:raise RuntimeError('BUILD_OBSERVATION_UNKNOWN')
    if len(builds)!=1:raise RuntimeError('BUILD_OBSERVATION_UNKNOWN')
    state=builds[0]['buildStatus']
    if state=='SUCCEEDED':break
    if state!='IN_PROGRESS':raise RuntimeError('BUILD_FAILED')
    self.stop.wait(10)
   else:raise RuntimeError('BUILD_OBSERVATION_UNKNOWN')
   self.check()
   if os.environ.get('RESOURCE_PUBLICATION_RELEASE_ENABLE')!='1':
    self.save({'phase':'built_for_review',**self.lease,'buildId':build_id})
    return {'state':'built_for_review','revision':claim['revision'],'buildId':build_id}
   self.leased('begin-release',buildId=build_id);phase='releasing';self.save({'phase':phase,**self.lease,'buildId':build_id})
   withdrawn=sorted(set((path.strip('/')+'/index.html') if path.strip('/') else 'index.html' for item in claim['resources'] for path in item['withdrawnPaths']))
   if self.scope=='home' and withdrawn:raise RuntimeError('INVALID_WITHDRAW_PATH')
   if self.scope=='resources' and any(not k.startswith('resources/') or '..' in k.split('/') for k in withdrawn):raise RuntimeError('INVALID_WITHDRAW_PATH')
   if self.scope=='pages' and any(k=='index.html' or not re.fullmatch(r'(?:[A-Za-z0-9_-]+/)+index\.html',k) or k.split('/')[0] in ['api','admin','resources','_astro','images','fonts','cms-preview','wp-content','help','hrms','lms','artifact-preview'] for k in withdrawn):raise RuntimeError('INVALID_WITHDRAW_PATH')
   env={**os.environ,'RESOURCE_PUBLICATION_SCOPE':self.scope,'RESOURCE_PUBLICATION_WORKER_TOKEN':self.token,'RESOURCE_CODEBUILD_ID':build_id,'RESOURCE_PUBLICATION_JOB_ID':str(claim['revision']),'RESOURCE_SOURCE_COMMIT':self.c['sourceCommit'],'RESOURCE_SOURCE_OBJECT_VERSION':self.c['sourceVersion'],'RESOURCE_SOURCE_PACKAGE_SHA256':self.c['sourcePackageSha256'],'RESOURCE_CMS_API_URL':'http://127.0.0.1:3002/api','RESOURCE_WORKER_API_URL':self.api,'RESOURCE_PUBLICATION_LEASE_TOKEN':self.lease['leaseToken'],'RESOURCE_WITHDRAW_KEYS':json.dumps(withdrawn)}
   # Entrypoint is fixed deployed code, not any field in resource content or the claimed event.
   self.proc=subprocess.Popen(['node','/opt/resource-cms/'+('publisher-'+self.scope if self.scope!='resources' else 'publisher')+'/tools/resource-publisher/deploy.mjs'],env=env,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
   output,error=self.proc.communicate(timeout=1800)
   if self.proc.returncode or self.lost.is_set():
    self.delivery_diagnostic(output,error,self.proc.returncode);raise RuntimeError('DELIVERY_UNKNOWN')
   try:receipt=json.loads(output.strip().splitlines()[-1])
   except (ValueError,IndexError):
    self.delivery_diagnostic(output,error,self.proc.returncode);raise RuntimeError('DELIVERY_UNKNOWN')
   if not isinstance(receipt,dict) or (self.scope!='resources' and receipt.get('scope')!=self.scope) or receipt.get('status')!='published' or receipt.get('buildId')!=build_id or receipt.get('sourceCommit')!=self.c['sourceCommit'] or not isinstance(receipt.get('manifestSha256'),str) or len(receipt['manifestSha256'])!=64:
    self.delivery_diagnostic(output,error,self.proc.returncode);raise RuntimeError('DELIVERY_UNKNOWN')
   self.save({'phase':'release_observed',**self.lease,'buildId':build_id,'receipt':receipt})
   bounded={'buildId':build_id,'sourceCommit':self.c['sourceCommit'],'manifestSha256':receipt['manifestSha256'],'artifactPrefix':receipt.get('artifactPrefix','')}
   self.leased('complete',receipt=bounded);self.save({'phase':'complete','revision':claim['revision'],'buildId':build_id,'receipt':bounded});return {'state':'completed','revision':claim['revision'],'buildId':build_id}
  except Exception as error:
   unknown=phase in ['start_unknown','releasing'] or str(error) in ['DELIVERY_UNKNOWN','BUILD_OBSERVATION_UNKNOWN']
   code='DELIVERY_UNKNOWN' if unknown else 'STALE_REVISION' if str(error)=='STALE_REVISION' else 'BUILD_FAILED'
   try:self.leased('fail',errorCode=code,summary='Controller '+code+'; inspect private persisted state and observed build before recovery.')
   except Exception:pass
   reason=str(error) if re.fullmatch('[A-Z_]{1,90}|AWS_OPERATION_FAILED:[a-z-]+:[a-z-]+',str(error)) else type(error).__name__
   self.save({'phase':'attention' if unknown else 'retry','revision':claim['revision'],'buildId':build_id,'errorCode':code,'failureReason':reason,**({'deliveryEvidence':self.delivery_evidence} if self.delivery_evidence else {})})
   return {'state':'attention' if unknown else 'retry','revision':claim['revision'],'errorCode':code}
  finally:self.stop.set();thread.join(timeout=2)
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--config',default='/opt/resource-cms/shared/source-config.json');parser.add_argument('--once',action='store_true');args=parser.parse_args()
 if os.environ.get('RESOURCE_PUBLICATION_ENABLE')!='1':raise SystemExit('Publication controller is disabled until controlled acceptance.')
 while True:
  result=Worker(args.config).run();print(json.dumps(result),flush=True)
  if args.once:break
  time.sleep(15)
