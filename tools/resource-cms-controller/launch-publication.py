#!/usr/bin/env python3
"""Trusted staging launch adapter; no editor-supplied paths or commands."""
import argparse,json,os,pathlib,subprocess,time
parser=argparse.ArgumentParser();parser.add_argument('scope',choices=['pages','resources']);args=parser.parse_args()
import hashlib
bootstrap=pathlib.Path('/opt/resource-cms/shared/network/proxy-agents.cjs')
assert hashlib.sha256(bootstrap.read_bytes()).hexdigest()=='767d4497c99f32e1ae2afec170d6cc93adb1fc33feced47366efdb3e79c63383'
private=json.loads(pathlib.Path('/opt/resource-cms/shared/environment.json').read_text())
for key in ['RESOURCE_PUBLICATION_WORKER_TOKEN','WEBSITE_PAGE_PUBLICATION_WORKER_TOKEN']:
 if key in private:os.environ[key]=str(private[key])
os.environ.update({'HTTP_PROXY':'http://127.0.0.1:3199','HTTPS_PROXY':'http://127.0.0.1:3199','NO_PROXY':'127.0.0.1,localhost,169.254.169.254','PATH':'/opt/resource-cms/node-v22.23.5-linux-x64/bin:/usr/local/bin:/usr/bin:/bin','NODE_OPTIONS':'--require=/opt/resource-cms/shared/network/proxy-agents.cjs','NODE_USE_ENV_PROXY':'1','AWS_REGION':'us-east-1','AWS_DEFAULT_REGION':'us-east-1'})
os.environ['RESOURCE_PUBLICATION_ENABLE']='1';os.environ['RESOURCE_PUBLICATION_RELEASE_ENABLE']='1'
# Claim a native queue only after the other scope has finished on this host.
# Releasing between polls lets both scopes progress; the S3 lock remains the
# cross-host publication authority inside the existing reviewed controller.
while True:
 result=subprocess.run(['/usr/bin/flock','--exclusive','/opt/resource-cms/state/publication-host.lock','/usr/bin/python3','/opt/resource-cms/shared/publication-controller.py','--config','/opt/resource-cms/shared/'+args.scope+'-source-config.json','--once'])
 if result.returncode:raise SystemExit(result.returncode)
 time.sleep(15)
