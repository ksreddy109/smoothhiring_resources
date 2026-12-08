import { initialArticleReference } from './website-initial-admission.ts'
import { isNativeDraftRequest } from './native-draft.ts'
import { ValidationError, type CollectionBeforeValidateHook } from 'payload'
import { isCmsAdmin } from './cms-access.ts'
import { contentLinkError, templateCloneRequests } from './website-page-fields.ts'
import { websiteContentError, restoreWebsiteContent, prepareWebsiteContent } from './website-content.ts'
import { randomUUID } from 'node:crypto'
import { hasResourceBody } from './resource-content.ts'
const invalid=(path:string,message:string)=>new ValidationError({errors:[{path,message}]})
export function websitePathError(value:unknown):true|string {
 if(typeof value!=='string'||value.length>300||!value.startsWith('/')||value.startsWith('//')||/[\\?#\u0000-\u0020]/.test(value))return 'Enter a website page path beginning with /.'
 if(value==='/')return true
 const parts=value.replace(/\/$/,'').slice(1).split('/')
 if(parts.some(p=>!(/^[A-Za-z0-9_-]+$/).test(p)))return 'Use letters, numbers, hyphens and underscores in page addresses.'
 if(['api','admin','cms-preview','artifact-preview','resources','help','hrms','lms','assets','_astro','images','fonts','wp-admin','wp-json'].includes(parts[0])||parts[0].startsWith('_'))return 'This path is reserved for the website.'
 return true
}
function copyTemplate(value:any,lexical=false):any {
 if(Array.isArray(value))return value.map(v=>copyTemplate(v,lexical))
 if(!value||typeof value!=='object')return value
 const content=lexical||!!value.root||typeof value.type==='string'&&typeof value.version==='number'
 return Object.fromEntries(Object.entries(value).filter(([k])=>content||!['id','createdAt','updatedAt','_status','publicationStatus','contentRevision'].includes(k)).map(([k,v])=>[k,k==='sourceImport'?structuredClone(v):copyTemplate(v,content)]))
}
// Payload intentionally skips field validators for draft saves; enforce safe editorial content in hooks too.
export function validateWebsiteEditorial(value:any,path='content'){
 if(value===undefined||value===null)return
 if(Array.isArray(value)){value.forEach((row,index)=>validateWebsiteEditorial(row,path+'.'+index));return}
 if(typeof value!=='object')return
 if(value.root){const problem=websiteContentError(value);if(problem)throw invalid(path,problem)}
 for(const [key,child] of Object.entries(value)){
  if(['sourceImport','templateSource','sourceNode','nativeContent','$'].includes(key))continue
  if(['href','url','src','mobileUrl','mobileSrc','avatarUrl','websiteUrl','canonical','socialImageUrl','buttonHref','phoneHref'].includes(key)&&child!==undefined&&child!==null&&child!==''){
   const valid=contentLinkError(child);if(valid!==true)throw invalid(path+'.'+key,valid)
  }
  if(key==='srcset'&&child){if(typeof child!=='string'||child.length>12000||child.split(',').some(part=>{const [url,size,extra]=part.trim().split(/\s+/);return contentLinkError(url)!==true||extra||size&&!/^\d+(?:\.\d+)?[wx]$/.test(size)}))throw invalid(path+'.srcset','Use valid responsive image addresses.')}
  validateWebsiteEditorial(child,path+'.'+key)
 }
}
export const prepareWebsitePage:CollectionBeforeValidateHook=async({data,operation,req})=>{
 if(operation!=='create'||isCmsAdmin({req})&&!data?.templateSource)return data
 if(process.env.WEBSITE_PAGE_PUBLICATION_SCOPE!=='pages'||process.env.WEBSITE_PAGE_IMPORT_COMPLETE!=='1')throw invalid('templateSource','Page templates are being prepared for this website.')
 const id=typeof data?.templateSource==='object'?data.templateSource?.id:data?.templateSource
 if(!id)throw invalid('templateSource','Choose an existing page template.')
 let source:any
 try{source=await req.payload.findByID({collection:'website-pages',id,depth:0,overrideAccess:true,req})}catch{throw invalid('templateSource','Choose an available page template.')}
 if(source._status!=='published'||source.allowTemplateClone!==true||['home','pricing'].includes(source.pageFamily))throw invalid('templateSource','Choose an available page template.')
 const path=data?.path,title=data?.title;const rawSlug=typeof path==='string'?path.replace(/^\/|\/$/g,'').replaceAll('/','--'):'';const slug=rawSlug.length<=150?rawSlug:'page-'+randomUUID()
 if(websitePathError(path)!==true||path==='/'||typeof slug!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_'-]{0,149}$/.test(slug)||typeof title!=='string'||!title.trim()||title.length>200)throw invalid('path','Enter a new page name, slug and website path.')
 if(source.pageFamily!=='article'&&!['ordinary-section','designed-product','industry'].includes(source.templateKey))throw invalid('templateSource','Choose an available page template.')
 const prepared=copyTemplate(source);if(prepared.article){prepared.article.sourceDocumentId='cms:'+randomUUID();prepared.templateKey='article-reading.v1'}templateCloneRequests.add(req)
 if(prepared.article){prepared.article.publishedAt=null;prepared.article.updatedAt=null}
 return {...prepared,templatePath:source.templatePath||source.path,title:title.trim(),slug,path,meta:{...prepared.meta,title:title.trim(),canonical:path},contractVersion:'website.page.v1',templateSource:source.id,_status:'draft',allowTemplateClone:false,sourceImport:{...source.sourceImport,clonedFromId:source.id,clonedFromRevision:source.contentRevision}}
}
function keepRows(rows:any[],old:any[],path:string){
 if(rows.length!==old.length)throw invalid(path,'Keep the sections and cards from this template; edit their headings, content and links.')
 rows.forEach((row,i)=>{const prior=old[i];const key=row.key??(row.id===prior.id?prior.key:undefined);if(key!==prior.key)throw invalid(path,'Keep the existing section and card order.');const submitted={...row};Object.assign(row,prior,submitted);row.key=prior.key;if(prior.assetKey!==undefined){if(submitted.assetKey&&submitted.assetKey!==prior.assetKey)throw invalid(path,'Keep the existing image slot.');row.assetKey=prior.assetKey}row.body=restoreWebsiteContent(submitted.body===undefined?prior.body:submitted.body,prior.body,path+':'+prior.key);if(row.answer)row.answer=restoreWebsiteContent(row.answer,prior.answer,path+':'+prior.key);for(const child of ['items','media','questions'])if(row[child])keepRows(row[child],prior[child]||[],path+'.'+child)})
}
export function validateWebsitePage(data:any,originalDoc:any,req:any){
 const family=data.pageFamily??originalDoc?.pageFamily??'home',path=data.path??originalDoc?.path,slug=data.slug??originalDoc?.slug,version=data.contractVersion??originalDoc?.contractVersion
 for(const key of ['hero','sections','tour','contentSections','article','meta'])if(data[key]!==undefined)validateWebsiteEditorial(data[key],key)
 if(websitePathError(path)!==true)throw invalid('path',websitePathError(path) as string)
 if(family==='home'&&(path!=='/'||slug!=='home'||!['home.editor.v1','website.page.v1'].includes(version)))throw invalid('path','Keep Home at the main website address.')
 if(family!=='home'&&(path==='/'||version!=='website.page.v1'))throw invalid('path','Use a distinct page address and the website page format.')
 const status=data._status??originalDoc?._status??'draft',draft=isNativeDraftRequest(req)
 if(family!=='home'&&status==='published'&&!draft&&process.env.WEBSITE_PAGE_PUBLICATION_SCOPE!=='pages')throw invalid('_status','Save this page as a draft while its website template is prepared.')
 if((data.templateKey??originalDoc?.templateKey)==='blog-archive.v1'){const rows=data.contentSections??originalDoc?.contentSections;if(path!=='/blog'||slug!=='blog'||rows?.length!==1||rows[0].key!=='article-list')throw invalid('contentSections','Use the Blog listing introduction for this page.')}
 if(!isCmsAdmin({req})&&originalDoc&&data.contentSections)keepRows(data.contentSections,originalDoc.contentSections||[],'contentSections')
 if(!isCmsAdmin({req})&&originalDoc&&data.templatePath!==undefined&&data.templatePath!==originalDoc.templatePath)throw invalid('templatePath','Keep the original page template.')
 if(data.article?.content!==undefined)data.article.content=restoreWebsiteContent(data.article.content,initialArticleReference(req,originalDoc?.id)?.content??originalDoc?.article?.content,path+':article');if(!isCmsAdmin({req})&&originalDoc?.article?.sourceDocumentId&&data.article){if(data.article.sourceDocumentId&&data.article.sourceDocumentId!==originalDoc.article.sourceDocumentId)throw invalid('article.sourceDocumentId','Keep the existing article identity.');data.article.sourceDocumentId=originalDoc.article.sourceDocumentId}
 if(data.contentSections){const prepareRows=(rows:any[])=>rows.forEach(row=>{for(const field of ['body','answer'])if(row[field])row[field]=prepareWebsiteContent(row[field]);for(const child of ['items','questions'])if(row[child])prepareRows(row[child])});prepareRows(data.contentSections)}
 if(family==='article'&&status==='published'&&!draft){
  const article={...originalDoc?.article,...data.article},meta={...originalDoc?.meta,...data.meta}
  if(String(article.sourceDocumentId||'').startsWith('cms:')){
   if(typeof meta.title!=='string'||!meta.title.trim())throw invalid('meta.title','Add a search title before publishing.')
   if(!article.author?.displayName?.trim())throw invalid('article.author.displayName','Add the author name before publishing.')
   if(typeof article.author?.slug!=='string'||!(/^[A-Za-z0-9_-]+$/).test(article.author.slug))throw invalid('article.author.slug','Use letters, numbers, hyphens or underscores for the author address.')
   for(const date of ['publishedAt','updatedAt'])if(typeof article[date]!=='string'||!Number.isFinite(Date.parse(article[date])))throw invalid('article.'+date,date==='publishedAt'?'Choose a publication date before publishing.':'Choose an article update date before publishing.')
   data.article={...article,excerpt:article.excerpt??''};data.meta={...meta,description:meta.description??''}
  }
 }
 if(family==='article'&&status==='published'&&!draft&&!hasResourceBody(data.article?.content??originalDoc?.article?.content))throw invalid('article.content','Add the full article content before publishing.')
 return data
}
