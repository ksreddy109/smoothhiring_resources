import os
import json,urllib.request,urllib.error,concurrent.futures,datetime
from pathlib import Path
p=Path(os.environ['RESOURCE_QA_DIR']);base=os.environ['RESOURCE_CMS_BASE'];assert base.startswith('http://127.0.0.1:') or base.startswith('http://localhost:'), 'LOCAL_CMS_ONLY';created=[];report={'scope':'Actual native Payload HTTP pagination, 501 own fictional published documents; no remote sources','started_at_utc':datetime.datetime.now(datetime.timezone.utc).isoformat()}
def req(method,path,data=None,token=None):
 h={'Content-Type':'application/json'}
 if token:h['Authorization']='JWT '+token
 r=urllib.request.urlopen(urllib.request.Request(base+path,data=json.dumps(data).encode() if data is not None else None,headers=h,method=method),timeout=60)
 return json.load(r)
cred=json.loads((p/'editor-private.json').read_text());token=req('POST','/users/login',cred)['token']
def create(i):
 text={'root':{'type':'root','version':1,'children':[{'type':'paragraph','version':1,'children':[{'type':'text','version':1,'text':f'Complete pagination resource {i}','format':0,'detail':0,'mode':'normal','style':''}]}]}}
 d=req('POST','/resource-pages',{'title':f'Pagination proof {i}','urlPath':f'e1-pagination/{i:04d}','pageType':'other','content':text,'_status':'published'},token)['doc'];created.append(d['id'])
try:
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(create,range(501)))
 page=1;ids=[];pages=[]
 while page:
  d=req('GET',f'/resource-pages?limit=100&page={page}&sort=urlPath&where[urlPath][like]=e1-pagination/')
  ids.extend(x['id'] for x in d['docs']);pages.append({'page':d['page'],'docs':len(d['docs']),'totalDocs':d['totalDocs'],'nextPage':d['nextPage']});page=d['nextPage'] if d['hasNextPage'] else None
 assert len(ids)==501 and len(set(ids))==501 and set(ids)==set(created),(len(ids),len(created))
 report.update(result='pass',record_count=len(ids),pages=pages)
except Exception as e:report.update(result='fail',error=str(e))
finally:
 failures=[]
 for id in created:
  try:req('DELETE',f'/resource-pages/{id}',token=token)
  except Exception as e:failures.append({'id':id,'error':str(e)})
 report.update(cleanup_deleted=len(created)-len(failures),cleanup_failures=failures,finished_at_utc=datetime.datetime.now(datetime.timezone.utc).isoformat());(p/'CMS_PAGINATION_QA.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
 if report.get('result')!='pass' or failures:raise SystemExit(1)
