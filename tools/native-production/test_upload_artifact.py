import importlib.util,pathlib,tempfile,unittest,hashlib
p=pathlib.Path(__file__).with_name('upload-artifact.py');spec=importlib.util.spec_from_file_location('upload',p);u=importlib.util.module_from_spec(spec);spec.loader.exec_module(u)
class Upload(unittest.TestCase):
 def run_case(self,existing=False,alter=None,corrupt=False):
  with tempfile.TemporaryDirectory() as d:
   file=pathlib.Path(d)/'input.zip';data=b'exact-artifact';file.write_bytes(data);calls=[];source='a'*40
   head={'VersionId':'v1','ETag':'"e1"','ContentLength':len(data),'ServerSideEncryption':'AES256','ContentType':'application/zip','Metadata':{'source-sha':source,'sha256':hashlib.sha256(data).hexdigest()}}
   if alter:head.update(alter)
   def call(args):
    calls.append(args)
    if args[1]=='put-object':
     self.assertIn('--if-none-match',args)
     if existing:raise RuntimeError('412 or unknown response')
     return {'VersionId':'v1'}
    if args[1]=='head-object':return head
    if args[1]=='get-object':
     self.assertIn('--version-id',args);self.assertIn('--if-match',args);pathlib.Path(args[-1]).write_bytes(b'wrong-artifact' if corrupt else data);return {'VersionId':'v1','ETag':'"e1"'}
    raise AssertionError('Unexpected operation')
   try:return u.upload(file,source,call)
   finally:self.assertEqual(sum(x[1]=='put-object' for x in calls),1)
 def test_new_upload_verified(self):self.assertEqual(self.run_case()['outcome'],'CREATED')
 def test_412_or_lost_response_reuses_exact_version(self):self.assertEqual(self.run_case(existing=True)['outcome'],'RECONCILED_EXISTING')
 def test_metadata_drift_rejected(self):
  for alter in [{'VersionId':'null'},{'ContentLength':1},{'ServerSideEncryption':'aws:kms'},{'ContentType':'text/plain'},{'Metadata':{}},{'ContentEncoding':'gzip'}]:
   with self.subTest(alter=alter):self.assertRaisesRegex(RuntimeError,'METADATA_MISMATCH',self.run_case,True,alter)
 def test_equal_length_wrong_bytes_rejected(self):self.assertRaisesRegex(RuntimeError,'BYTES_MISMATCH',self.run_case,True,None,True)
if __name__=='__main__':unittest.main()
