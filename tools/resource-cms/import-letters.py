import os,json,urllib.request,urllib.error,hashlib,datetime
from pathlib import Path
p=Path(os.environ['RESOURCE_QA_DIR']);packet=Path(os.environ['RESOURCE_LETTER_PACKET']);base=os.environ['RESOURCE_CMS_BASE'];assert base.startswith('http://127.0.0.1:') or base.startswith('http://localhost:'), 'LOCAL_CMS_ONLY';report={'scope':'Actual native CMS HTTP/SQL import of Website-owned38letter pure-data configs; full rendered page bodies preserved separately','packet_sha256':hashlib.sha256(packet.read_bytes()).hexdigest(),'started_at_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'records':[]}
def req(m,path,data=None,token=None):
 h={'Content-Type':'application/json'}
 if token:h['Authorization']='JWT '+token
 try:r=urllib.request.urlopen(urllib.request.Request(base+path,data=json.dumps(data).encode() if data is not None else None,method=m,headers=h),timeout=60)
 except urllib.error.HTTPError as e:r=e
 d=json.loads(r.read());assert r.status<400,(r.status,str(d)[:500]);return d
try:
 token=req('POST','/users/login',json.loads((p/'editor-private.json').read_text()))['token'];records=json.loads(packet.read_text())['records'];assert len(records)==38
 for r in records:
  doc=req('GET','/resource-pages?draft=true&where[urlPath][equals]='+r['urlPath'],token=token)['docs'];assert len(doc)==1;doc=doc[0];original=doc['content'];details={**doc.get('resourceDetails',{}),'templateConfig':r['templateConfig'],'templateContent':r['content']};provenance={**doc['sourceImport'],'letterExtraction':r['source'],'letterPacketSha256':report['packet_sha256']}
  req('PATCH',f"/resource-pages/{doc['id']}",{'resourceDetails':details,'sourceImport':provenance,'_status':'published'},token);public=req('GET',f"/resource-pages/{doc['id']}");assert public['content']==original and public['resourceDetails']['templateConfig']==r['templateConfig'] and public['resourceDetails']['templateContent']==r['content'] and 'sourceImport' not in public
  report['records'].append({'urlPath':r['urlPath'],'id':doc['id'],'fields':len(r['templateConfig']['fields']),'variants':len(r['templateConfig']['variants']),'bodyUnchanged':True})
 report['result']='pass'
except Exception as e:report['result']='fail';report['error']=str(e)
finally:
 report['finished_at_utc']=datetime.datetime.now(datetime.timezone.utc).isoformat();(p/'LETTER_CMS_IMPORT_QA.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='records'}))
 if report['result']!='pass':raise SystemExit(1)
