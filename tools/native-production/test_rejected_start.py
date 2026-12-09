import importlib.util,json,pathlib,tempfile,unittest
from unittest.mock import patch
p=pathlib.Path(__file__).with_name('reconcile-rejected-start.py');spec=importlib.util.spec_from_file_location('rejected',p);r=importlib.util.module_from_spec(spec);spec.loader.exec_module(r)
def fixture():
 source='a'*40;key='b'*64;request={'name':r.PIPELINE,'clientRequestToken':key,'sourceRevisions':[{'actionName':'WebsiteSource','revisionType':'COMMIT_ID','revisionValue':source},{'actionName':'ProductionSnapshotSource','revisionType':'S3_OBJECT_VERSION_ID','revisionValue':'input1'}]}
 state={'phase':'starting','contentKey':key,'sourceCommit':source,'inputVersion':'input1','request':request};raw=r.canonical(state)
 a={'version':'native-cms-rejected-start.v1','account':r.ACCOUNT,'pipelineName':r.PIPELINE,'stateSHA256':r.sha(raw),'requestSHA256':r.sha(r.canonical(request)),'contentKey':key,'clientRequestToken':key,'sourceCommit':source,'inputVersion':'input1','executionNotCreated':True,'pipeline':{'name':r.PIPELINE,'type':'V2','configurationSHA256':'c'*64},'cloudTrail':{'eventId':'12345678-1234-4123-8123-123456789abc','eventSHA256':'d'*64,'eventTime':'2026-12-09T08:11:22Z','eventName':'StartPipelineExecution','eventSource':'codepipeline.amazonaws.com','principalArn':'arn:aws:sts::'+r.ACCOUNT+':assumed-role/cms-production-snapshot-producer/fixed','errorCode':'ValidationException','errorMessage':'Source revisions can only be used with V2 pipelines.','responseElements':None,'requestParameters':request}}
 return raw,a
class Rejected(unittest.TestCase):
 def test_exact_known_rejection_validates(self):
  raw,a=fixture();self.assertEqual(r.validate(raw,a)['phase'],'starting')
 def test_unknown_mismatch_or_unproven_start_fails(self):
  for key,value in [('stateSHA256','0'*64),('requestSHA256','0'*64),('clientRequestToken','0'*64),('executionNotCreated',False),('inputVersion','other')]:
   raw,a=fixture();a[key]=value;self.assertRaises(ValueError,r.validate,raw,a)
  for key,value in [('errorCode','AccessDenied'),('responseElements',{}),('errorMessage','timeout'),('principalArn','other')]:
   raw,a=fixture();a['cloudTrail'][key]=value;self.assertRaises(ValueError,r.validate,raw,a)
  raw,a=fixture();s=json.loads(raw);s['executionId']='exists';self.assertRaises(ValueError,r.validate,r.canonical(s),a)
 def test_single_use_preserves_original_bytes(self):
  with tempfile.TemporaryDirectory()as td:
   base=pathlib.Path(td);state=base/'dispatch.json';attest=base/'attest.json';raw,a=fixture();state.write_bytes(raw);attest.write_bytes(r.canonical(a));attest.chmod(0o600)
   with patch.object(r,'BASE',base),patch.object(r.os,'geteuid',return_value=0),patch.object(r.stat,'S_ISREG',return_value=True):
    # Temp files must genuinely belong to root for production; mock only the
    # ownership guard in local fixture via Path.lstat's returned st_uid.
    import os
    if os.getuid()!=0:
     original=pathlib.Path.lstat
     def info(p):
      x=original(p);return type('Stat',(),{'st_mode':x.st_mode,'st_uid':0,'st_size':x.st_size})()
     ctx=patch.object(pathlib.Path,'lstat',info)
    else:ctx=patch.object(r.os,'geteuid',return_value=0)
    with ctx:result=r.reconcile(state,attest)
   archive=pathlib.Path(result['receipt']);self.assertEqual((archive/'state.original.json').read_bytes(),raw);self.assertTrue((archive/'consumed.json').is_file());self.assertFalse(state.exists());self.assertFalse(attest.exists())
 def test_wrong_permissions_fail_before_retire(self):
  with tempfile.TemporaryDirectory()as td:
   base=pathlib.Path(td);state=base/'state';attest=base/'attest';raw,a=fixture();state.write_bytes(raw);attest.write_bytes(r.canonical(a));attest.chmod(0o644)
   with patch.object(r.os,'geteuid',return_value=0):self.assertRaisesRegex(ValueError,'ROOT_PRIVATE',r.reconcile,state,attest)
   self.assertEqual(state.read_bytes(),raw)
 def test_partial_reconciliation_is_not_retried(self):
  with tempfile.TemporaryDirectory()as td:
   base=pathlib.Path(td);state=base/'state';attest=base/'attest';raw,a=fixture();state.write_bytes(raw);attest.write_bytes(r.canonical(a));attest.chmod(0o600)
   # Exercise the fail-closed existing journal guard without requiring root files.
   (base/('rejected-start-'+r.sha(raw))).mkdir()
   original=pathlib.Path.lstat
   def info(p):
    x=original(p);return type('Stat',(),{'st_mode':x.st_mode,'st_uid':0,'st_size':x.st_size})()
   with patch.object(r,'BASE',base),patch.object(r.os,'geteuid',return_value=0),patch.object(pathlib.Path,'lstat',info):self.assertRaises(FileExistsError,r.reconcile,state,attest)
   self.assertEqual(state.read_bytes(),raw);self.assertTrue(attest.exists())
if __name__=='__main__':unittest.main()
