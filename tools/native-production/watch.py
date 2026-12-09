"""Normal service loop; metadata observer and official website capture, never SQL publishing."""
import pathlib,json,subprocess,tempfile,time,sys,os,hashlib
from refresh import refresh
ROOT=pathlib.Path(__file__).resolve().parent
config=pathlib.Path(sys.argv[1]).resolve();cfg=json.loads(config.read_text())
if cfg.get('enabled')is not True:raise SystemExit('Production bridge not admitted')
work=pathlib.Path(cfg['stateFile']).parent;work.mkdir(parents=True,exist_ok=True,mode=0o700)
node='/opt/resource-cms/node-v22.23.5-linux-x64/bin/node';last=None;captured=None
stateFile=pathlib.Path(cfg['stateFile'])
if stateFile.exists():
 s=json.loads(stateFile.read_text())
 if s.get('phase')=='completed'and s.get('nativeRevisions')and s.get('sourcePolicySHA256'):last=json.dumps(s['nativeRevisions'],sort_keys=True)+s['sourcePolicySHA256']
while True:
 try:
  session=json.loads(pathlib.Path('/run/smoothhiring-cms-producer/expiration.json').read_text())
  if session.get('version')!='cms-producer-session.v1'or session.get('roleArn')!='arn:aws:iam::507071832009:role/cms-production-snapshot-producer'or session.get('expiresAt',0)<=time.time()+30:raise RuntimeError('Producer credential session expired or unavailable')
  refresh(cfg)
  native=json.loads(subprocess.check_output([node,str(ROOT/'observe.mjs'),cfg['observerConfigFile']],text=True,timeout=15))
  policy=json.loads(pathlib.Path(cfg['sourcePolicyFile']).read_text());event=json.dumps({k:native[k]['latestRevision']for k in ['pages','resources']},sort_keys=True)+policy['policySHA256']
  if event!=last or captured is None:
   captured=json.loads(subprocess.check_output([node,str(ROOT/'capture.mjs'),str(config)],text=True,timeout=180))
   after=json.loads(subprocess.check_output([node,str(ROOT/'observe.mjs'),cfg['observerConfigFile']],text=True,timeout=15))
   if any(after[k]['latestRevision']!=native[k]['latestRevision']for k in ['pages','resources']):raise RuntimeError('Native Publish changed during capture; next poll will capture it')
   last=event;cache=work/'last-capture.json';cache.write_text(json.dumps({'event':event,'captured':captured}));cache.chmod(0o600)

  if captured:
   with tempfile.TemporaryDirectory(dir=work)as d:
    c=pathlib.Path(d)/'capture.json';n=pathlib.Path(d)/'events.json';c.write_text(json.dumps(captured));n.write_text(json.dumps(native));os.chmod(c,0o600);os.chmod(n,0o600)
    subprocess.run([sys.executable,str(ROOT/'dispatch.py'),'--config',str(config),'--capture-result',str(c),'--native-events',str(n),'--execute'],check=True,timeout=60)
 except Exception as e:print(json.dumps({'state':'attention','errorType':type(e).__name__,'message':str(e)[:180]}),flush=True)
 time.sleep(30)
