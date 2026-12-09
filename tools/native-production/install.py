#!/usr/bin/env python3
"""Run only by reviewed CodeDeploy. Installs the bridge; never restarts the native CMS/API."""
import pathlib,json,hashlib,os,shutil,subprocess,sys,fcntl,importlib.util
src=pathlib.Path(__file__).resolve().parent;root=pathlib.Path('/opt/resource-cms');manifest=json.loads((src/'bridge-artifact.json').read_text());sha=manifest['sourceCommit']
assert len(sha)==40 and all(c in '0123456789abcdef'for c in sha)
# Explicitly admit the existing shared native runtime. A native-code change needs its
# own reviewed normal runtime artifact, not a silent bridge-only deployment.
native=(root/'current').resolve();assert native==pathlib.Path('/opt/resource-cms/releases/031a7977b31d5f34')
for name,h in manifest['nativeSourceFiles'].items():
 assert '..'not in pathlib.PurePosixPath(name).parts and name.startswith('apps/cms/')
 assert hashlib.sha256((native/name).read_bytes()).hexdigest()==h,'Native source drift; stop before mutation'
for name,h in manifest['files'].items():assert hashlib.sha256((src/name).read_bytes()).hexdigest()==h
cfg=root/'shared/production-bridge/bridge.json';assert cfg.is_file(),'E2 reviewed private profile must be provisioned first'
c=json.loads(cfg.read_text());assert c['pipeline']=='smoothhiring-website-production'and c['target']=='https://smoothhiring.com'
subprocess.run(['id','cmsprodbridge'],check=True,capture_output=True)
release=root/'production-bridge/releases'/sha
if not release.exists():
 shutil.copytree(src,release,symlinks=False)
 for d,dirs,files in os.walk(release):
  os.chmod(d,0o750)
  for name in files:os.chmod(pathlib.Path(d)/name,0o640)
 subprocess.run(['chown','-R','root:cmsprodbridge',str(release)],check=True)
stateDir=root/'state/production-bridge';stateDir.mkdir(parents=True,exist_ok=True,mode=0o700)
subprocess.run(['chown','cmsprodbridge:cmsprodbridge',str(stateDir)],check=True)
lock=(stateDir/'dispatch.lock').open('a');fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
subprocess.run(['chown','cmsprodbridge:cmsprodbridge',str(stateDir/'dispatch.lock')],check=True)
assert pathlib.Path(c['stateFile']).with_suffix('.lock')==stateDir/'dispatch.lock','Shared dispatcher lock required'
units=['website-production-credentials.service','website-production-credentials.timer','website-production-bridge.service']
wasActive={name:subprocess.run(['systemctl','is-active','--quiet',name]).returncode==0 for name in units}
wasEnabled={name:subprocess.run(['systemctl','is-enabled','--quiet',name]).returncode==0 for name in units}
current=root/'production-bridge/current';prior=os.readlink(current)if current.is_symlink()else None
unitRoot=pathlib.Path('/etc/systemd/system')
oldUnits={name:(unitRoot/name).read_bytes()if(unitRoot/name).exists()else None for name in units}
rejectionGate=(root/'shared/production-bridge/rejected-start-attestation.json').exists()
try:
 if c.get('enabled')is True:
  assert c.get('normalDeployPolicyContract')=='native-cms-plan-policy.v1','Future policy/HEAD-fence contract must pass before enabling'
 subprocess.run(['systemctl','stop',*reversed(units)],check=False,capture_output=True)
 spec=importlib.util.spec_from_file_location('rejected_start',src/'reconcile-rejected-start.py');rejected=importlib.util.module_from_spec(spec);spec.loader.exec_module(rejected)
 reconciliation=rejected.reconcile(pathlib.Path(c['stateFile']))
 pending=current.with_name('current.next');pending.unlink(missing_ok=True);pending.symlink_to(release);os.replace(pending,current)
 for name in units:shutil.copyfile(src/name,unitRoot/name)
 subprocess.run(['systemctl','daemon-reload'],check=True)
 if c.get('enabled')is True:
  subprocess.run(['systemctl','start','website-production-credentials.service'],check=True)
  subprocess.run(['systemctl','enable','--now','website-production-credentials.timer','website-production-bridge.service'],check=True)
 print(json.dumps({'state':'BRIDGE_INSTALLED'if c.get('enabled')is True else'BRIDGE_STAGED_DISABLED','sourceCommit':sha,'nativeCMSRestarted':False,'productionAPIChanged':False,'rejectedStartReconciliation':reconciliation}))
except Exception:
 subprocess.run(['systemctl','stop',*reversed(units)],check=False,capture_output=True)
 if prior:
  pending=current.with_name('current.rollback');pending.unlink(missing_ok=True);pending.symlink_to(prior);os.replace(pending,current)
 else:current.unlink(missing_ok=True)
 for name,body in oldUnits.items():
  if body is not None:(unitRoot/name).write_bytes(body)
  else:(unitRoot/name).unlink(missing_ok=True)
 subprocess.run(['systemctl','daemon-reload'],check=True)
 for name in units:
  subprocess.run(['systemctl','enable'if wasEnabled[name]else'disable',name],check=False,capture_output=True)
  if wasActive[name]and not(rejectionGate and name=='website-production-bridge.service'):subprocess.run(['systemctl','start',name],check=True)
 raise
