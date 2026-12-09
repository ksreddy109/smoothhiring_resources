"""A retained publication lock must prevent queue claims and paid builds."""
import importlib.util,json,pathlib,subprocess,types,unittest
from unittest.mock import patch
spec=importlib.util.spec_from_file_location('publication_controller',pathlib.Path(__file__).with_name('controller.py'))
controller=importlib.util.module_from_spec(spec);spec.loader.exec_module(controller)
class LockGateTest(unittest.TestCase):
 def worker(self,scope):
  worker=controller.Worker.__new__(controller.Worker);worker.scope=scope;calls=[]
  def api(action,data):calls.append(action);return {'state':'idle'}
  worker.api_call=api;return worker,calls
 def exercise(self,scope,body,code=0,error=None):
  worker,calls=self.worker(scope)
  with patch.object(controller.subprocess,'run',return_value=types.SimpleNamespace(returncode=code,stdout=body),side_effect=error)as run:
   try:result=worker.run();failure=None
   except Exception as exc:result=None;failure=exc
   self.assertEqual(run.call_args.args[0],['aws','s3','cp','s3://smoothhiring-codepipeline-artifacts-507071832009/resource-publications/publisher.lock','-','--only-show-errors','--region','us-east-1'])
   self.assertEqual(run.call_args.kwargs['timeout'],30)
  return result,failure,calls
 def test_retained_lock_blocks_both_scope_claims(self):
  for scope in ['pages','resources']:
   result,error,calls=self.exercise(scope,json.dumps({'version':1,'released':False,'jobId':'814'}));self.assertIsNone(error);self.assertEqual(result,{'state':'waiting_publication_lock'});self.assertEqual(calls,[])
 def test_released_marker_allows_normal_claim(self):
  for scope in ['pages','resources']:
   result,error,calls=self.exercise(scope,json.dumps({'version':1,'released':True,'jobId':'814'}));self.assertIsNone(error);self.assertEqual(result,{'state':'idle'});self.assertEqual(calls,['claim'])
 def test_bad_or_missing_marker_never_claims(self):
  for scope in ['pages','resources']:
   for body in ['{','null','[]','{}','x'*4097,json.dumps({'version':2,'released':True}),json.dumps({'version':True,'released':True}),json.dumps({'version':1,'released':'true'})]:
    with self.subTest(scope=scope,body=body[:50]):
     result,error,calls=self.exercise(scope,body);self.assertIsNone(result);self.assertIsInstance(error,RuntimeError);self.assertEqual(str(error),'PUBLICATION_LOCK_INVALID');self.assertEqual(calls,[])
 def test_read_failure_never_claims(self):
  for scope in ['pages','resources']:
   result,error,calls=self.exercise(scope,'',code=1);self.assertIsNone(result);self.assertEqual(str(error),'PUBLICATION_LOCK_READ_UNAVAILABLE');self.assertEqual(calls,[])
 def test_timeout_never_claims(self):
  for scope in ['pages','resources']:
   result,error,calls=self.exercise(scope,'',error=subprocess.TimeoutExpired('aws',30));self.assertIsNone(result);self.assertIsInstance(error,subprocess.TimeoutExpired);self.assertEqual(calls,[])
if __name__=='__main__':unittest.main()
