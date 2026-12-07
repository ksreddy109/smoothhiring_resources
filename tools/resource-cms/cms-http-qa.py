import os
import json,urllib.request,urllib.error,secrets,time,datetime
from pathlib import Path
p=Path(os.environ['RESOURCE_QA_DIR']);base=os.environ['RESOURCE_CMS_BASE'];assert base.startswith('http://127.0.0.1:') or base.startswith('http://localhost:'), 'LOCAL_CMS_ONLY';report={'started_at_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'Actual Payload3.84.1 HTTP/editor lifecycle on own local PostgreSQL18.6; no remote/provider calls','cases':[]};created=[]
def req(method,path,data=None,token=None,headers=None):
 h={'Content-Type':'application/json',**(headers or {})}
 if token:h['Authorization']='JWT '+token
 request=urllib.request.Request(base+path,data=json.dumps(data).encode() if data is not None else None,method=method,headers=h)
 try:r=urllib.request.urlopen(request,timeout=30)
 except urllib.error.HTTPError as e:r=e
 text=r.read().decode();return r.status,r.headers,json.loads(text) if text else {}
def check(id,ok,actual=None):
 report['cases'].append({'id':id,'result':'pass' if ok else 'fail','actual':actual});assert ok,id

def body(text):return {'root':{'type':'root','children':[{'type':'paragraph','children':[{'type':'text','text':text,'detail':0,'format':0,'mode':'normal','style':'','version':1}],'direction':None,'format':'','indent':0,'version':1}],'direction':None,'format':'','indent':0,'version':1}}
try:
 private=p/'editor-private.json'
 if private.exists():cred=json.loads(private.read_text())
 else:cred={'email':'resource-editor@example.com','password':secrets.token_urlsafe(24)};private.write_text(json.dumps(cred));private.chmod(0o600)
 st,_,d=req('POST','/users/first-register',cred)
 check('CMS-BOOTSTRAP-LOCAL-01',st in (200,201,400,403),{'status':st})
 st,h,d=req('POST','/users/login',cred);check('CMS-NATIVE-LOGIN-01',st==200,{'status':st});token=d['token'];cookie=h.get('Set-Cookie','').split(';')[0]
 st,_,prior=req('GET','/resource-pages?draft=true&limit=1000',token=token)
 for doc in prior.get('docs',[]):
  if doc.get('urlPath','').startswith('e1-proof/') or doc.get('title')=='Resources hub proof':req('DELETE',f"/resource-pages/{doc['id']}",token=token)
 value={'title':'Resource API publication proof','urlPath':'e1-proof/resource-body','pageType':'template-detail','content':body('Published original body — preserve every sentence.'),'_status':'draft'}
 st,_,d=req('POST','/resource-pages',value);check('CMS-ANON-WRITE-DENIED-01',st in (401,403),{'status':st})
 st,_,d=req('POST','/resource-pages?draft=true',value,token);check('CMS-DRAFT-CREATE-01',st==201,{'status':st,'errors':d.get('errors')});id=d['doc']['id'];created.append(id)
 st,_,d=req('GET','/resource-pages?draft=true&where[status][equals]=draft');check('CMS-DRAFT-LIST-PRIVATE-01',st==200 and not d['docs'],{'status':st,'totalDocs':d.get('totalDocs')})
 st,_,d=req('GET',f'/resource-pages/{id}?draft=true');check('CMS-DRAFT-ID-PRIVATE-01',st in (403,404),{'status':st})
 st,_,d=req('GET','/resource-pages/versions');check('CMS-VERSIONS-PRIVATE-01',st in (401,403),{'status':st})
 st,_,d=req('PATCH',f'/resource-pages/{id}',{'_status':'published'},token);check('CMS-NATIVE-PUBLISH-01',st==200,{'status':st,'errors':d.get('errors')})
 st,h,d=req('GET',f'/resource-pages/{id}');check('CMS-FULL-BODY-01',st==200 and d['content']==value['content'] and d['_status']=='published' and d['status']=='published',{'status':st,'native_status':d.get('_status'),'legacy_status':d.get('status')});check('CMS-NO-STORE-01','no-store' in h.get('Cache-Control',''),{'cache_control':h.get('Cache-Control')});published_at=d['updatedAt']
 st,_,d=req('PATCH',f'/resource-pages/{id}?draft=true',{'_status':'draft','content':body('Private unpublished revision')},token);check('CMS-SAVE-DRAFT-01',st==200,{'status':st})
 st,_,d=req('GET',f'/resource-pages/{id}');check('CMS-DRAFT-DOES-NOT-REPLACE-LIVE-01',st==200 and d['content']==value['content'],{'status':st,'actual_body':d.get('content')})
 new=body('Published revision two with <script> preserved as inert text.')
 st,_,d=req('PATCH',f'/resource-pages/{id}',{'_status':'published','content':new},token);check('CMS-REPUBLISH-01',st==200,{'status':st});st,_,d=req('GET',f'/resource-pages/{id}');check('CMS-PUBLISH-REFRESH-01',st==200 and d['content']==new and d['updatedAt']!=published_at,{'status':st,'updatedAt':d.get('updatedAt')})
 st,h,d=req('GET','/resource-pages',headers={'Origin':'http://127.0.0.1:9594'});check('CMS-CORS-ALLOWED-01',h.get('Access-Control-Allow-Origin')=='http://127.0.0.1:9594',{'origin':h.get('Access-Control-Allow-Origin')})
 st,h,d=req('GET','/resource-pages',headers={'Origin':'https://unapproved.example'});check('CMS-CORS-UNAPPROVED-01',h.get('Access-Control-Allow-Origin')!='https://unapproved.example',{'origin':h.get('Access-Control-Allow-Origin')})
 st,_,d=req('PATCH',f'/resource-pages/{id}',{'title':'Unapproved change'},headers={'Cookie':cookie,'Origin':'https://unapproved.example'});check('CMS-CSRF-UNAPPROVED-01',st in (401,403),{'status':st})
 st,_,d=req('POST','/resource-pages',{'title':'No body','urlPath':'e1-proof/no-body','pageType':'other','_status':'published'},token);check('CMS-EMPTY-PUBLISH-DENIED-01',st==400,{'status':st})
 bad=body('Unsafe link');bad['root']['children'][0]['children']=[{'type':'link','fields':{'url':'javascript:alert(1)'},'children':body('click')['root']['children'][0]['children'],'version':3}]
 st,_,d=req('PATCH',f'/resource-pages/{id}',{'content':bad},token);check('CMS-UNSAFE-LINK-DENIED-01',st==400,{'status':st})
 st,_,d=req('POST','/resource-pages',{'title':'Bad path','urlPath':'e1-proof/%2e%2e','content':body('preserved'),'pageType':'other','_status':'published'},token);check('CMS-ENCODED-DOT-DENIED-01',st==400,{'status':st})
 st,_,d=req('POST','/resource-pages',{'title':'Resources hub proof','urlPath':'','content':body('Full hub introduction'),'pageType':'hub','_status':'published'},token);check('CMS-HUB-EMPTY-PATH-01',st==201,{'status':st,'errors':d.get('errors')});created.append(d['doc']['id'])
 st,_,d=req('POST','/resource-pages',{'title':'Duplicate hub','urlPath':'','content':body('Duplicate'),'pageType':'hub','_status':'published'},token);check('CMS-PATH-UNIQUE-01',st in (400,409),{'status':st})
 st,_,d=req('PATCH',f'/resource-pages/{id}',{'_status':'draft'},token);check('CMS-UNPUBLISH-01',st==200,{'status':st});st,_,d=req('GET',f'/resource-pages/{id}');check('CMS-UNPUBLISHED-NOT-PUBLIC-01',st in (403,404),{'status':st})
 report['created_record_ids']=created
except Exception as e:report['failure']=str(e)
finally:
 report['finished_at_utc']=datetime.datetime.now(datetime.timezone.utc).isoformat();(p/'CMS_HTTP_QA.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({'cases':len(report['cases']),'passed':sum(x['result']=='pass' for x in report['cases']),'failure':report.get('failure')}))
 if report.get('failure'):raise SystemExit(1)
