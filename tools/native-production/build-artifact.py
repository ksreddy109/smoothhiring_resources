"""Normal CI source artifact; no credentials, DB rows, fixtures, or media copied."""
import pathlib,subprocess,json,hashlib,shutil,sys
repo=pathlib.Path(__file__).resolve().parents[2];here=pathlib.Path(__file__).resolve().parent;out=pathlib.Path(sys.argv[1]).resolve();out.mkdir(parents=True,exist_ok=False)
source=subprocess.check_output(['git','-C',str(repo),'rev-parse','HEAD'],text=True).strip()
subprocess.run(['git','-C',str(repo),'diff','--exit-code','1ce1b766b8f5dd454da56dd13eecf210b5fbe134','HEAD','--','apps/cms'],check=True)
files=['refresh-credentials.py','website-production-credentials.service','website-production-credentials.timer','sdk-call.mjs','protocol.py','dispatch.py','refresh.py','watch.py','observe.mjs','capture.mjs','input-env.mjs','install.py','reconcile-rejected-start.py','website-production-bridge.service','package.json','package-lock.json']
manifest={'version':'native-cms-bridge-artifact.v1','sourceCommit':source,'admittedNativeSource':'1ce1b766b8f5dd454da56dd13eecf210b5fbe134','nativeSourceFiles':{},'files':{}}
for f in files:
 shutil.copyfile(here/f,out/f);manifest['files'][f]=hashlib.sha256((out/f).read_bytes()).hexdigest()
shutil.copyfile(repo/'tools/resource-cms-controller/network/proxy-agents.cjs',out/'proxy-agents.cjs');manifest['files']['proxy-agents.cjs']=hashlib.sha256((out/'proxy-agents.cjs').read_bytes()).hexdigest()
# A locked, isolated pg and producer SDK dependency tree is produced by npm ci in the normal CI job.
shutil.copytree(here/'node_modules',out/'node_modules',symlinks=True)
for f in subprocess.check_output(['git','-C',str(repo),'ls-files','apps/cms'],text=True).splitlines():
 if pathlib.Path(f).suffix in ['.ts','.tsx','.mjs','.json']and 'payload-types'not in f:manifest['nativeSourceFiles'][f]=hashlib.sha256((repo/f).read_bytes()).hexdigest()
shutil.copyfile(here/'appspec.yml',out/'appspec.yml');(out/'bridge-artifact.json').write_text(json.dumps(manifest,indent=2));print(json.dumps({'sourceCommit':source,'directory':str(out),'nativeBinaryRebuilt':False,'admittedExistingSource':manifest['admittedNativeSource']}))
