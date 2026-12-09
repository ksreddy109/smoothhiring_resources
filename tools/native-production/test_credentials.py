import importlib.util,json,os,pathlib,tempfile,unittest,stat
from unittest.mock import patch
spec=importlib.util.spec_from_file_location('broker',pathlib.Path(__file__).with_name('refresh-credentials.py'));broker=importlib.util.module_from_spec(spec);spec.loader.exec_module(broker)
NOW=1800000000
def result():return {'Credentials':{'AccessKeyId':'ASIA'+'A'*16,'SecretAccessKey':'x'*40,'SessionToken':'s'*80,'Expiration':'2027-01-15T08:15:00Z'}}
# Use an explicit UTC instant rather than the machine's local timezone.
NOW=broker.expiration('2027-01-15T08:00:00Z')
class Credentials(unittest.TestCase):
 def test_clean_chain_ignores_ambient_static_keys(self):
  with patch.dict(os.environ,{'AWS_ACCESS_KEY_ID':'ambient','AWS_PROFILE':'broad','AWS_WEB_IDENTITY_TOKEN_FILE':'foreign'}):
   e=broker.clean_environment();self.assertNotIn('AWS_ACCESS_KEY_ID',e);self.assertNotIn('AWS_PROFILE',e);self.assertNotIn('AWS_WEB_IDENTITY_TOKEN_FILE',e);self.assertEqual(e['AWS_CONFIG_FILE'],'/dev/null')
 def test_exact_short_session_required(self):
  self.assertEqual(broker.validated_credentials(result(),NOW)[1],NOW+900)
  for r in [{}, {'Credentials':{**result()['Credentials'],'AccessKeyId':'AKIA'+'A'*16}}, {'Credentials':{**result()['Credentials'],'SessionToken':'s\ninjected'}}]:self.assertRaises((ValueError,KeyError),broker.validated_credentials,r,NOW)
  self.assertRaises(ValueError,broker.validated_credentials,result(),NOW+901)
  self.assertRaises(ValueError,broker.validated_credentials,result(),NOW-3600)
 def test_atomic_scoped_file_and_no_secret_in_metadata(self):
  with tempfile.TemporaryDirectory()as d:
   root=pathlib.Path(d);root.chmod(0o750);broker.store_session(root,result(),NOW,os.getuid(),os.getgid());self.assertEqual(stat.S_IMODE((root/'credentials').stat().st_mode),0o640);self.assertEqual((root/'credentials').stat().st_uid,os.getuid());m=json.loads((root/'expiration.json').read_text());self.assertEqual(m['roleArn'],broker.ROLE);self.assertNotIn('AccessKeyId',m);self.assertEqual(len(list(root.iterdir())),2)
 def test_invalid_session_preserves_last_valid_bytes(self):
  with tempfile.TemporaryDirectory()as d:
   root=pathlib.Path(d);root.chmod(0o750);broker.store_session(root,result(),NOW,os.getuid(),os.getgid());before={p.name:p.read_bytes()for p in root.iterdir()};self.assertRaises(ValueError,broker.store_session,root,result(),NOW+901,os.getuid(),os.getgid());self.assertEqual(before,{p.name:p.read_bytes()for p in root.iterdir()})
 def test_symlink_or_world_readable_directory_rejected(self):
  with tempfile.TemporaryDirectory()as d:
   root=pathlib.Path(d);link=root/'link';link.symlink_to(root);self.assertRaises(ValueError,broker.secure_directory,link,os.getuid(),os.getgid());root.chmod(0o755);self.assertRaises(ValueError,broker.secure_directory,root,os.getuid(),os.getgid())
 def test_main_refuses_nonroot_before_sts(self):
  with patch.object(os,'geteuid',return_value=1000),patch.object(broker.subprocess,'run')as call:
   self.assertRaises(PermissionError,broker.main);call.assert_not_called()
if __name__=='__main__':unittest.main()
