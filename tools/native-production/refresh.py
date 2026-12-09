"""Fetch only the normal production source registry and its versioned official reader bundle."""
import pathlib,json,subprocess,tempfile,hashlib,tarfile,os
BUCKET='smoothhiring-codepipeline-artifacts-507071832009';KEY='production-website-state/approved-source.json'
READERS={'pages-core.mjs','home-core.mjs','navigation-core.mjs','core.mjs','cms-json.mjs','release.json'}
ROOT=pathlib.Path(__file__).resolve().parent
NODE='/opt/resource-cms/node-v22.23.5-linux-x64/bin/node'
def aws(*args):return json.loads(subprocess.check_output([NODE,str(ROOT/'sdk-call.mjs'),*args],text=True))
def digest(file):
 h=hashlib.sha256()
 with pathlib.Path(file).open('rb')as f:
  for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
 return h.hexdigest()
def refresh(cfg):
 root=pathlib.Path(cfg['stateFile']).parent;root.mkdir(parents=True,exist_ok=True,mode=0o700)
 with tempfile.TemporaryDirectory(dir=root)as d:
  d=pathlib.Path(d);f=d/'policy.json';meta=aws('s3api','get-object','--bucket',BUCKET,'--key',KEY,str(f));p=json.loads(f.read_text());source=p.get('sourceCommit','')
  if p.get('approved')is not True or p.get('repository')!='KetSoftware/smoothhiring-website'or p.get('branch')!='production'or len(source)!=40 or any(c not in '0123456789abcdef'for c in source):raise ValueError('SOURCE_POLICY_NOT_ADMITTED')
  if set(p.get('readerFiles',{}))!=READERS-{'release.json'}:raise ValueError('OFFICIAL_READER_INVENTORY_MISMATCH')
  target=root/'readers'/source
  if not target.exists():
   ref=p['readerBundle'];archive=d/'readers.tar.gz'
   if not ref['key'].startswith('production-website-readers/')or '..'in ref['key'].split('/')or not ref.get('versionId'):raise ValueError('UNPINNED_READER_BUNDLE')
   aws('s3api','get-object','--bucket',BUCKET,'--key',ref['key'],'--version-id',ref['versionId'],str(archive))
   if digest(archive)!=ref['sha256']:raise ValueError('READER_BUNDLE_CHANGED')
   stage=d/'unpacked';stage.mkdir()
   with tarfile.open(archive)as t:
    members=t.getmembers()
    if len(members)!=len(READERS)or {m.name for m in members}!=READERS or any(not m.isfile()or m.size>32_000_000 for m in members):raise ValueError('UNSAFE_READER_BUNDLE')
    for m in members:
     with t.extractfile(m)as src,(stage/m.name).open('wb')as out:
      for b in iter(lambda:src.read(1024*1024),b''):out.write(b)
   for name,h in p['readerFiles'].items():
    if digest(stage/name)!=h:raise ValueError('READER_SOURCE_HASH_MISMATCH')
   if digest(stage/'release.json')!=p['releaseSHA256']:raise ValueError('RELEASE_INPUT_CHANGED')
   target.parent.mkdir(exist_ok=True,mode=0o700);os.replace(stage,target)
  p.update(policyKey=KEY,policyVersion=meta['VersionId'],policySHA256=digest(f),readerRoot=str(target),releaseFile=str(target/'release.json'))
  dest=pathlib.Path(cfg['sourcePolicyFile']);tmp=dest.with_suffix('.tmp');tmp.write_text(json.dumps(p));tmp.chmod(0o600);os.replace(tmp,dest)
 return p
if __name__=='__main__':
 import sys
 p=refresh(json.loads(pathlib.Path(sys.argv[1]).read_text()));print(json.dumps({'sourceCommit':p['sourceCommit'],'policyVersion':p['policyVersion']}))
