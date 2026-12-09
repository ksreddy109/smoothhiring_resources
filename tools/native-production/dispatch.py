"""One immutable production dispatch. Default is inspection; enable only through normal CI."""
import argparse,os,pathlib,json,subprocess,tempfile,zipfile,hashlib,uuid,fcntl,datetime
from protocol import *
ROOT=pathlib.Path(__file__).resolve().parent
NODE='/opt/resource-cms/node-v22.23.5-linux-x64/bin/node'
def aws(*args):return json.loads(subprocess.check_output([NODE,str(ROOT/'sdk-call.mjs'),*args],text=True))
def save(file,value):
 tmp=file.with_name(file.name+'.tmp');fd=os.open(tmp,os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600)
 with os.fdopen(fd,'w')as h:json.dump(value,h);h.flush();os.fsync(h.fileno())
 os.replace(tmp,file)
 fd=os.open(file.parent,os.O_RDONLY|os.O_DIRECTORY)
 try:os.fsync(fd)
 finally:os.close(fd)
def main():
 parser=argparse.ArgumentParser();parser.add_argument('--config',required=True);parser.add_argument('--capture-result',required=True);parser.add_argument('--native-events',required=True);parser.add_argument('--execute',action='store_true');a=parser.parse_args()
 cfg=json.loads(pathlib.Path(a.config).read_text());captured=json.loads(pathlib.Path(a.capture_result).read_text());native=json.loads(pathlib.Path(a.native_events).read_text());stateFile=pathlib.Path(cfg['stateFile']);stateFile.parent.mkdir(parents=True,exist_ok=True,mode=0o700)
 require(cfg.get('enabled')is True and cfg.get('pipeline')==PIPELINE and cfg.get('target')=='https://smoothhiring.com','BRIDGE_NOT_ADMITTED')
 require(aws('sts','get-caller-identity')['Account']==ACCOUNT,'WRONG_AWS_ACCOUNT');p=aws('codepipeline','get-pipeline','--name',PIPELINE)['pipeline'];validate_pipeline(p)
 pin=snapshot_input(captured['manifest'],captured['descriptor'],native,captured['sourcePolicy']);key=pin['contentKey']
 with stateFile.with_suffix('.lock').open('a')as lock:
  fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB);state=json.loads(stateFile.read_text())if stateFile.exists()else None
  predecessor=None
  if state:
   if a.execute and state.get('phase')!='completed'and state.get('contentKey')!=key and state.get('latestInputContentKey')!=key:
    # Advance the immutable input HEAD while the old execution is still running.
    # The normal Deploy HEAD fence cancels that older content before traffic.
    with tempfile.TemporaryDirectory()as td:
     z=pathlib.Path(td)/'snapshot.zip'
     with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED)as h:h.writestr('production-snapshot-input.json',json.dumps(pin,separators=(',',':')))
     obj=aws('s3api','put-object','--bucket',BUCKET,'--key',INPUT_KEY,'--body',str(z),'--server-side-encryption','AES256','--content-type','application/zip')
    state.update(latestInputContentKey=key,latestInputVersion=obj['VersionId']);save(stateFile,state)
   if state.get('phase')=='completed'and state.get('contentKey')!=key:state=None
   elif state.get('phase')=='running':
    status=aws('codepipeline','get-pipeline-execution','--pipeline-name',PIPELINE,'--pipeline-execution-id',state['executionId'])['pipelineExecution']['status'];delivery=None
    if status=='Succeeded':
     with tempfile.NamedTemporaryFile()as f:
      aws('s3api','get-object','--bucket',BUCKET,'--key','production-website-state/current.json',f.name);delivery=json.loads(pathlib.Path(f.name).read_text())
    if a.execute and newer_publication_handoff(state,key,status):
     predecessor={'executionId':state['executionId'],'contentKey':state['contentKey'],'terminalStatus':status,'state':state}
     # Retain predecessor before replacing current dispatch state; never retry its key.
     require(bool(re.fullmatch(r'[A-Za-z0-9-]{1,128}',state['executionId'])),'INVALID_PREDECESSOR_EXECUTION')
     save(stateFile.with_name(stateFile.name+'.predecessor-'+state['executionId']+'.json'),predecessor)
     state=None
    else:
     action=next_action(state,state['contentKey'],status,delivery)
     if action=='complete':state['phase']='completed';save(stateFile,state)
     print(json.dumps({'action':action,'executionId':state['executionId']}));return
   else:print(json.dumps({'action':next_action(state,key)}));return
  # Never supersede a normal software/source deployment with an automatic content event.
  active=aws('codepipeline','list-pipeline-executions','--pipeline-name',PIPELINE,'--max-results','20')['pipelineExecutionSummaries']
  if any(x['status']in ['InProgress','Stopping']for x in active):print(json.dumps({'action':'wait-existing-normal-pipeline'}));return
  if not a.execute:print(json.dumps({'action':'ready-no-writes','contentKey':key,'nativeRevisions':pin['nativeRevisions']}));return
  with tempfile.TemporaryDirectory()as d:
   z=pathlib.Path(d)/'snapshot.zip'
   with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED)as h:h.writestr('production-snapshot-input.json',json.dumps(pin,separators=(',',':')))
   object=aws('s3api','put-object','--bucket',BUCKET,'--key',INPUT_KEY,'--body',str(z),'--server-side-encryption','AES256','--content-type','application/zip');require(bool(object.get('VersionId')),'INPUT_VERSION_MISSING')
  request=start_request(p,pin['sourceCommit'],object['VersionId'],key);state={'phase':'starting','contentKey':key,'sourceCommit':pin['sourceCommit'],'snapshotManifestSHA256':pin['snapshotManifest']['sha256'],'inputVersion':object['VersionId'],'request':request,'nativeRevisions':pin['nativeRevisions'],'sourcePolicySHA256':pin['sourcePolicy']['sha256'],'latestInputContentKey':key,'latestInputVersion':object['VersionId'],'recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat()}
  if predecessor:state['predecessor']={k:predecessor[k]for k in ['executionId','contentKey','terminalStatus']}
  save(stateFile,state)
  # Persist intent BEFORE Start. If the call's result is lost, the next run stops for reconciliation.
  try:result=aws('codepipeline','start-pipeline-execution','--cli-input-json',json.dumps(request))
  except Exception:print(json.dumps({'action':'attention-start-outcome-unknown','contentKey':key}));raise
  state.update(phase='running',executionId=result['pipelineExecutionId']);save(stateFile,state);print(json.dumps({'action':'normal-pipeline-started','executionId':state['executionId'],'contentKey':key}))
if __name__=='__main__':main()
