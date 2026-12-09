#!/usr/bin/env python3
"""Create immutable deployment object once; reconcile existing bytes without overwrite."""
import hashlib,json,os,pathlib,re,subprocess,tempfile
BUCKET='smoothhiring-codepipeline-artifacts-507071832009'
def aws(args):
 p=subprocess.run(['aws',*args],capture_output=True)
 if p.returncode:raise RuntimeError('AWS_OPERATION_FAILED')
 return json.loads(p.stdout or b'{}')
def upload(file,source,call=aws):
 if not re.fullmatch('[a-f0-9]{40}',source):raise ValueError('SOURCE_SHA_REQUIRED')
 file=pathlib.Path(file);data=file.read_bytes();digest=hashlib.sha256(data).hexdigest();key=f'native-cms-authoring/builds/{source}/bridge.zip'
 metadata={'source-sha':source,'sha256':digest};attempt='CREATED'
 try:
  call(['s3api','put-object','--bucket',BUCKET,'--key',key,'--body',str(file),'--if-none-match','*','--server-side-encryption','AES256','--content-type','application/zip','--metadata',json.dumps(metadata)])
 except Exception:
  # No second Put. A lost response or 412 is reconciled only by exact remote bytes.
  attempt='RECONCILED_EXISTING'
 head=call(['s3api','head-object','--bucket',BUCKET,'--key',key])
 version=head.get('VersionId');etag=head.get('ETag')
 if not version or version=='null' or not etag or head.get('ContentLength')!=len(data) or head.get('ServerSideEncryption')!='AES256' or head.get('ContentType')!='application/zip' or head.get('ContentEncoding') or head.get('Metadata')!=metadata:raise RuntimeError('IMMUTABLE_ARTIFACT_METADATA_MISMATCH')
 with tempfile.TemporaryDirectory() as temp:
  target=pathlib.Path(temp)/'artifact.zip'
  result=call(['s3api','get-object','--bucket',BUCKET,'--key',key,'--version-id',version,'--if-match',etag,str(target)])
  observed=target.read_bytes()
  if result.get('VersionId')!=version or result.get('ETag')!=etag or len(observed)!=len(data) or hashlib.sha256(observed).hexdigest()!=digest or observed!=data:raise RuntimeError('IMMUTABLE_ARTIFACT_BYTES_MISMATCH')
 return {'VersionId':version,'ETag':etag,'sha256':digest,'size':len(data),'outcome':attempt,'key':key}
if __name__=='__main__':
 try:print(json.dumps(upload('native-cms-bridge.zip',os.environ['GITHUB_SHA'])))
 except Exception as e:raise SystemExit(str(e) if str(e).isupper() else 'ARTIFACT_UPLOAD_FAILED')
