import os,json,re,hashlib,datetime,urllib.request,urllib.error
from pathlib import Path
from bs4 import BeautifulSoup,NavigableString,Tag
OUT=Path(os.environ['RESOURCE_QA_DIR']);SOURCE=Path(os.environ['RESOURCE_SOURCE_DIR']);base=os.environ['RESOURCE_CMS_BASE'];assert base.startswith('http://127.0.0.1:') or base.startswith('http://localhost:'), 'LOCAL_CMS_ONLY';report={'task_id':'3cba38dc-53c8-4bd8-980a-368d533ebc95','started_at_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source_manifest_sha256':hashlib.sha256((SOURCE/'MIGRATION_MANIFEST.json').read_bytes()).hexdigest(),'records':[]}
def req(method,path,data=None,token=None):
 h={'Content-Type':'application/json'}
 if token:h['Authorization']='JWT '+token
 try:r=urllib.request.urlopen(urllib.request.Request(base+path,data=json.dumps(data).encode() if data is not None else None,method=method,headers=h),timeout=90)
 except urllib.error.HTTPError as e:r=e
 raw=r.read().decode();d=json.loads(raw) if raw else {};assert r.status<400,(r.status,str(d)[:500]);return d

def elem(type,children,**extra):return {'type':type,'children':children,'direction':None,'format':'','indent':0,'version':1,**extra}
def txt(s,fmt=0):return {'type':'text','text':s,'detail':0,'format':fmt,'mode':'normal','style':'','version':1}
def children(n,fmt=0):
 result=[]
 for c in n.children:result.extend(convert(c,fmt))
 return result

PRESERVE_ANCHORS=True

def convert(n,fmt=0):
 result=_convert(n,fmt)
 if PRESERVE_ANCHORS and isinstance(n,Tag) and n.get('id'):
  id=n['id']
  if not re.fullmatch(r'[A-Za-z0-9_.:-]{1,200}',id):raise Exception('UNSUPPORTED_SOURCE_ID:'+id)
  return [elem('paragraph',[],nativeContent={'id':id,'anchor':True,'tag':n.name}),*result]
 return result

def _convert(n,fmt=0):
 if isinstance(n,NavigableString):return [txt(str(n),fmt)] if str(n).strip() else []
 if not isinstance(n,Tag) or n.name in ['svg','script','style','noscript','img','input','select','textarea']:return []
 fmt|={'strong':1,'b':1,'em':2,'i':2,'u':8,'s':4,'code':16}.get(n.name,0)
 c=children(n,fmt)
 if n.name in ['h1','h2','h3','h4','h5','h6']:return [elem('heading',inline(c),tag=n.name)]
 if n.name in ['p','blockquote']:return [elem('quote' if n.name=='blockquote' else 'paragraph',inline(c))] if c else []
 if n.name in ['ul','ol']:return [elem('list',c,listType='number' if n.name=='ol' else 'bullet',tag=n.name,start=1)]
 if n.name=='li':return [elem('listitem',c,value=1)]
 if n.name=='br':return [{'type':'linebreak','version':1}]
 if n.name=='hr':return [{'type':'horizontalrule','version':1}]
 if n.name=='a' and n.get('href'):
  url=n['href']
  if url.startswith(('https:','http:','mailto:','tel:','#')) or (url.startswith('/') and not url.startswith('//')):return [elem('link',inline(c),fields={'url':url,'newTab':n.get('target')=='_blank','linkType':'custom'},version=3)]
 return c

def inline(nodes):
 result=[]
 for n in nodes:
  if n['type'] in ['text','link','autolink','linebreak']:result.append(n)
  else:result.extend(inline(n.get('children',[])))
 return result

def root(nodes):
 blocks=[];pending=[]
 for n in nodes:
  if n['type'] in ['text','link','linebreak']:pending.append(n)
  else:
   if pending:blocks.append(elem('paragraph',pending));pending=[]
   blocks.append(n)
 if pending:blocks.append(elem('paragraph',pending))
 return {'root':elem('root',blocks)}

def texts(n):
 if isinstance(n,list):return ' '.join(texts(x) for x in n)
 if not isinstance(n,dict):return ''
 return n.get('text','') if n.get('type')=='text' else texts(n.get('children',[])) if 'children' in n else texts(n['root']) if 'root' in n else ''
def norm(s):return ' '.join(s.split())

def pointer(d,p):
 for key in p.strip('/').split('/'):d=d[key.replace('~1','/').replace('~0','~')]
 return d
try:
 token=req('POST','/users/login',json.loads((OUT/'editor-private.json').read_text()))['token'];manifest=json.loads((SOURCE/'MIGRATION_MANIFEST.json').read_text());source=json.loads((SOURCE/'SOURCE_RECORDS.json').read_text());selections={x['path']:x for x in json.loads((SOURCE/'IMPORT_SELECTIONS.json').read_text())['routes']};existing=req('GET','/resource-pages?draft=true&limit=1000',token=token)['docs'];by_path={d['urlPath']:d for d in existing}
 # Remove only own earlier fixture rows to leave the exact source corpus.
 for d in existing:
  if d.get('urlPath','').startswith('e1-proof/') or d.get('title')=='Resources hub proof':req('DELETE',f"/resource-pages/{d['id']}",token=token);by_path.pop(d['urlPath'],None)
 for r in manifest['routes']:
  path=r['path'].removeprefix('/resources/').rstrip('/');capture=json.loads(Path(r['rendered_baseline']['file']).read_text());soup=BeautifulSoup(capture.get('mainHtml',''),'html.parser')
  for n in soup.select('svg,script,style,noscript,img'):n.decompose()
  PRESERVE_ANCHORS=False;legacy_content=root(children(soup));PRESERVE_ANCHORS=True
  content=root(children(soup));source_ids=[n['id'] for n in soup.select('[id]')];serialized_ids=[]
  def ids_of(node):
   if isinstance(node,list):
    for n in node:ids_of(n)
   elif isinstance(node,dict):
    if node.get('nativeContent',{}).get('id'):serialized_ids.append(node['nativeContent']['id'])
    for k,v in node.items():
     if k!='nativeContent':ids_of(v)
  ids_of(content);assert sorted(source_ids)==sorted(serialized_ids),(path,'SOURCE_ID_MISMATCH',len(source_ids),len(serialized_ids))
  expect=norm(soup.get_text(' ',strip=True));actual=norm(texts(content));assert actual==expect,(path,'BODY_TEXT_MISMATCH',len(expect),len(actual))
  exceptions=r.get('exceptions',[]);missing='NO_MATCHING_SOURCE_BODY' in exceptions;original_content=json.loads(json.dumps(content));repairs=next(x['mapping'] for x in json.loads(Path(os.environ['RESOURCE_DECISIONS_JSON']).read_text())['decisions'] if x['id']=='RE04')
  def repair_links(node):
   if isinstance(node,list):
    for child in node:repair_links(child)
   elif isinstance(node,dict):
    if node.get('type')=='link' and node.get('fields',{}).get('url') in repairs:node['fields']['url']=repairs[node['fields']['url']]
    for child in node.values():repair_links(child)
  legacy_original=json.loads(json.dumps(legacy_content));repair_links(legacy_content);repair_links(content)
  before_copy=json.loads(json.dumps(content));copy_delta=json.loads(Path(os.environ['RESOURCE_PROMOTIONAL_DECISION_JSON']).read_text());copy_units=0
  def apply_copy(node):
   global copy_units
   if isinstance(node,list):
    for child in node:apply_copy(child)
   elif isinstance(node,dict):
    if r['kind']=='job-description-detail' and node.get('type')=='heading' and norm(texts(node))==copy_delta['original']:
     node['children']=[txt(copy_delta['replacement'])];copy_units+=1
    for child in node.values():apply_copy(child)
  apply_copy(content);final_actual=norm(texts(content));assert final_actual==actual.replace(copy_delta['original'],copy_delta['replacement'],copy_units)

  variants=[{**v,'value':pointer(source,v['json_pointer'])} for v in r['source_body_variants']]
  selection=selections[r['path']];selected=selection['selectedBody'];assert not selected or any(v['module']==selected['module'] and v['export']==selected['export'] for v in variants)
  provenance={'contentDeltas':[{'id':'RE06','original':copy_delta['original'],'replacement':copy_delta['replacement'],'units':copy_units}] if copy_units else [],'selectionAlgorithm':'native-last-assignment-v1','selectedBody':selected,'retainedOtherBodyVariants':selection['retainedOtherBodyVariants'],'version':'resource-import.v1','sourcePath':r['path'],'sourceManifestSha256':report['source_manifest_sha256'],'renderedBodySha256':capture.get('bodyTextSha256'),'sourceExportSha256':r['source_export_sha256'],'recordIds':r['source_record_ids'],'registryRecords':r['source_registry_records'],'bodyVariants':variants,'variantDisposition':'Preserve current rendered baseline; variants retained without merge; Product decides any wording change','exceptions':exceptions,'sourceHtml':capture.get('mainHtml',''),'sourceImages':r['images']}
  kind=r['kind'];ptype='template-category' if kind=='template-hub' else 'template-detail' if kind.endswith('detail') else kind
  title=r['source_registry_records'][-1]['title'];h1=next((h['text'] for h in capture.get('headings',[]) if h['text']),title)
  value={'title':title,'urlPath':path,'pageType':ptype,'description':r['source_seo']['description'],'h1':h1,'content':content if not missing else None,'_status':'draft' if missing else 'published','meta':{'title':r['source_seo']['title'],'description':r['source_seo']['description']},'sourceImport':provenance,'resourceDetails':{'kind':kind,'sourceRecordIds':r['source_record_ids'],'sourceUrls':r['source_urls'],'relatedLinks':r['related_links'],'images':r['images'],'documentWorkflow':{'required':kind in ['offer-detail','rejection-detail','interview-detail'],'status':'Existing source editor/preview/DOCX behavior owned by Website; not established by content import'}}}
  old=by_path.get(path)
  # Never overwrite a human-edited imported resource during a retry.
  if old and old.get('sourceImport',{}).get('sourceManifestSha256')!=report['source_manifest_sha256']:raise Exception('UNOWNED_EXISTING_PATH:'+path)
  if old:
   def without_anchors(node):
    if isinstance(node,list):return [without_anchors(n) for n in node if not(isinstance(n,dict) and n.get('nativeContent',{}).get('anchor'))]
    if isinstance(node,dict):return {k:without_anchors(v) for k,v in node.items()}
    return node
   if old.get('content') not in [value['content'],before_copy if not missing else None,legacy_content if not missing else None,legacy_original if not missing else None,original_content if not missing else None,without_anchors(value['content']),without_anchors(original_content) if not missing else None]:raise Exception('CONTENT_CHANGED_REVIEW_REQUIRED:'+path)
   value['resourceDetails']={**old.get('resourceDetails',{}),**value['resourceDetails']}
   value['sourceImport']={**old.get('sourceImport',{}),**value['sourceImport'],'approvedHrefRepairs':repairs}
  unchanged=old is not None and all(old.get(k)==v for k,v in value.items() if k!='meta') and all((old.get('meta') or {}).get(k)==v for k,v in value['meta'].items())
  doc=old if unchanged else req('PATCH' if old else 'POST',f"/resource-pages/{old['id']}" if old else '/resource-pages',value,token)['doc']
  read=req('GET',f"/resource-pages/{doc['id']}?draft=true",token=token);assert read['content']==value['content'];assert read['sourceImport']['bodyVariants']==variants
  report['records'].append({'path':r['path'],'action':'reused' if unchanged else 'updated' if old else 'created','id':doc['id'],'status':doc['_status'],'body_chars':len(actual) if not missing else 0,'source_ids':len(source_ids),'approvedCopyUnits':copy_units,'body_text_sha256':hashlib.sha256(final_actual.encode()).hexdigest() if not missing else None,'registry_records':len(r['source_record_ids']),'variants':len(variants),'exceptions':exceptions})
 # Apply Product RE02/RE03 separately from the656baseline, never a guessed public Teaching Assistant URL.
 decisions_path=Path(os.environ['RESOURCE_DECISIONS_JSON'])
 decisions=json.loads(decisions_path.read_text());assert any(x['id']=='RE02' for x in decisions['decisions'])
 module='Modules/Marketing/Resources/Templates/JobDescriptionTemplates/DescriptionTemplatePageConstants/EducationConstants.ts'
 for export,path,publish in [('ForeignLanguageTeacherJobDescription','job-description-templates/foreign-language-teacher-job-description',True),('TeachingAssistantJobDescription','__source-only/TeachingAssistantJobDescription',False)]:
  body=source['bodies'][module][export];nodes=[elem('heading',[txt(body['title'])],tag='h2'),elem('paragraph',[txt(body['preRead'])]),elem('paragraph',[txt(body['jobRole'])])]
  for sec in body['sections']:
   nodes.append(elem('heading',[txt(sec['heading'])],tag='h3'))
   if sec.get('paragraph'):nodes.append(elem('paragraph',[txt(sec['paragraph'])]))
   if sec.get('paragraphs'):nodes.append(elem('list',[elem('listitem',[txt(t)],value=i+1) for i,t in enumerate(sec['paragraphs'])],listType='bullet',tag='ul',start=1))
  content=root(nodes);data={'title':body['title'],'urlPath':path,'pageType':'template-detail','h1':body['title'],'description':body['jobRole'],'content':content,'_status':'published' if publish else 'draft','sourceOnly':not publish,'sourceImport':{'version':'resource-import.v1','sourceManifestSha256':report['source_manifest_sha256'],'decisionId':'RE02' if publish else 'RE03','decisionSha256':hashlib.sha256(decisions_path.read_bytes()).hexdigest(),'module':module,'export':export,'originalBody':body,'publicPathApproved':publish},'resourceDetails':{'kind':'job-description-detail','sourceRecordIds':[],'originalSourceBody':body,'publicPathApproved':publish}}
  old=by_path.get(path);unchanged=old is not None and all(old.get(k)==v for k,v in data.items());doc=old if unchanged else req('PATCH' if old else 'POST',f"/resource-pages/{old['id']}" if old else '/resource-pages',data,token)['doc'];read=req('GET',f"/resource-pages/{doc['id']}?draft=true",token=token);assert read['content']==content and read['sourceImport']['originalBody']==body
  report['records'].append({'path':'/resources/'+path+'/' if publish else None,'internalKey':None if publish else path,'action':'reused' if unchanged else 'updated' if old else 'created','id':doc['id'],'status':doc['_status'],'body_chars':len(texts(content)),'registry_records':0,'variants':1,'decisionId':'RE02' if publish else 'RE03','publicPathApproved':publish})
 report['result']='pass';report['summary']={'cms_records':len(report['records']),'reused':sum(x['action']=='reused' for x in report['records']),'published':sum(x['status']=='published' for x in report['records']),'held_draft':sum(x['status']=='draft' for x in report['records']),'source_registry_records':sum(x['registry_records'] for x in report['records']),'variant_objects_retained':sum(x['variants'] for x in report['records'])}
except Exception as e:report['result']='fail';report['error']=str(e)
finally:
 report['finished_at_utc']=datetime.datetime.now(datetime.timezone.utc).isoformat();(OUT/'FULL_IMPORT_QA.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='records'}))
 if report['result']!='pass':raise SystemExit(1)
