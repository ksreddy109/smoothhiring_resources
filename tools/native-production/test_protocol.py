import unittest,copy
from protocol import *
def pipeline():
 return {'name':PIPELINE,'pipelineType':'V2','stages':[{'name':'Source','actions':[{'name':'WebsiteSource','actionTypeId':{'category':'Source','provider':'CodeStarSourceConnection'},'configuration':{'FullRepositoryId':'KetSoftware/smoothhiring-website','BranchName':'production'}}]}]+[{'name':stage,'actions':[{'name':stage+'Action','actionTypeId':{'category':stage,'provider':'CodeBuild'},'configuration':{'ProjectName':project,'PrimarySource':'SourceArtifact'},'inputArtifacts':[{'name':'SourceArtifact'}]+([{'name':'SiteArtifact'}]if stage=='Deploy'else[])}]}for stage,project in [('Build','smoothhiring-website-production-artifact'),('Deploy','smoothhiring-website-production-deploy')]]}
class Protocol(unittest.TestCase):
 def test_v2_pins_both_sources_without_variables(self):
  p=patch_pipeline(pipeline());r=start_request(p,'a'*40,'version-1','b'*64);self.assertNotIn('variables',r);self.assertEqual([x['revisionType']for x in r['sourceRevisions']],['COMMIT_ID','S3_OBJECT_VERSION_ID']);self.assertEqual(p['stages'][1]['actions'][0]['configuration'],pipeline()['stages'][1]['actions'][0]['configuration']);self.assertEqual(p['stages'][2]['actions'][0]['inputArtifacts'],[{'name':'SourceArtifact'},{'name':'SiteArtifact'},{'name':'ProductionSnapshotInput'}])
 def test_v1_or_missing_type_cannot_reach_pinned_start(self):
  for kind in ['V1',None]:
   p=pipeline()
   if kind is None:p.pop('pipelineType')
   else:p['pipelineType']=kind
   self.assertRaisesRegex(ValueError,'PIPELINE_TARGET_MISMATCH',patch_pipeline,p)
 def test_missing_deploy_secondary_rejected(self):
  p=patch_pipeline(pipeline());p['stages'][2]['actions'][0]['inputArtifacts'].pop();self.assertRaisesRegex(ValueError,'SECONDARY_INPUT_WIRING_REQUIRED',validate_pipeline,p)
 def test_wrong_target_or_branch_rejected(self):
  p=patch_pipeline(pipeline());p['stages'][0]['actions'][0]['configuration']['BranchName']='main';self.assertRaisesRegex(ValueError,'CODE_SOURCE_MISMATCH',validate_pipeline,p)
 def test_no_unversioned_or_override_key(self):
  p=patch_pipeline(pipeline());self.assertRaises(ValueError,start_request,p,'a'*40,'','b'*64);p['stages'][0]['actions'][1]['configuration']['AllowOverrideForS3ObjectKey']='true';self.assertRaises(ValueError,validate_pipeline,p)
 def test_native_publish_does_not_wait_for_v2_delivery(self):
  good={'state':'building','latestRevision':2,'completedRevision':1,'buildId':'v2-build'};self.assertEqual(native_event_pair({'pages':good,'resources':good}),{'pages':2,'resources':2});self.assertRaises(ValueError,native_event_pair,{'pages':{'state':'unknown'},'resources':good})
 def test_pending_native_publish_does_not_require_v2_claim(self):
  for state in ['pending','completed','failed']:
   s={'state':state,'latestRevision':4,'completedRevision':2};self.assertEqual(native_event_pair({'pages':s,'resources':s}),{'pages':4,'resources':4})
 def test_unknown_start_never_retries(self):self.assertEqual(next_action({'phase':'starting','contentKey':'k'},'k'),'attention-start-outcome-unknown')
 def test_same_execution_polled_and_delivery_must_match(self):
  s={'phase':'running','contentKey':'k','executionId':'e','sourceCommit':'a'*40,'snapshotManifestSHA256':'b'*64};self.assertEqual(next_action(s,'k','InProgress'),'poll-same-execution');self.assertEqual(next_action(s,'k','Succeeded',{}),'attention-delivery-unconfirmed');self.assertEqual(next_action(s,'k','Succeeded',{'releaseId':'k','sourceCommit':'a'*40,'snapshotManifestSHA256':'b'*64}),'complete')
 def test_other_release_never_confirms_delivery(self):
  s={'phase':'running','contentKey':'k','executionId':'e','sourceCommit':'a'*40,'snapshotManifestSHA256':'b'*64};self.assertEqual(next_action(s,'k','Succeeded',{'releaseId':'other','sourceCommit':'a'*40,'snapshotManifestSHA256':'b'*64}),'attention-delivery-unconfirmed')
 def test_dedup_and_changed_content_guard(self):self.assertEqual(next_action({'phase':'completed','contentKey':'k'},'k'),'deduplicated');self.assertRaises(ValueError,next_action,{'phase':'running','contentKey':'old'},'new')
 def test_new_head_publication_waits_for_old_known_terminal_run(self):
  old='a'*64;new='b'*64;s={'phase':'running','contentKey':old,'executionId':'old-execution'}
  self.assertFalse(newer_publication_handoff(s,new,'Failed'))
  s.update(latestInputContentKey=new,latestInputVersion='new-version')
  for status in ['InProgress','Stopping',None,'Unknown','Succeeded']:self.assertFalse(newer_publication_handoff(s,new,status))
  for status in ['Failed','Stopped','Superseded']:self.assertTrue(newer_publication_handoff(s,new,status))
  self.assertEqual(next_action(s,old,'Failed'),'failed-existing-execution')
 def test_same_key_and_unknown_start_never_handoff(self):
  key='a'*64;s={'phase':'running','contentKey':key,'executionId':'old-execution','latestInputContentKey':key,'latestInputVersion':'v'}
  self.assertFalse(newer_publication_handoff(s,key,'Failed'));s['phase']='starting';s['latestInputContentKey']='b'*64
  self.assertFalse(newer_publication_handoff(s,'b'*64,'Failed'));self.assertEqual(next_action({'phase':'starting','contentKey':key},key),'attention-start-outcome-unknown')
if __name__=='__main__':unittest.main()
