import { recordNativeDraftOperation, isNativeDraftRequest } from '../lib/native-draft.ts'
import { createHash } from 'node:crypto'
import { ValidationError, type Field, type GlobalConfig } from 'payload'
import { adminField, isCmsAdmin, isCmsEditor } from '../lib/cms-access.ts'
import { validateWebsiteEditorial } from '../lib/website-page-policy.ts'
import { contentLinkError } from '../lib/website-page-fields.ts'
import { canonicalWebsiteValue } from '../lib/website-media.ts'
const error=(path:string,message:string)=>new ValidationError({errors:[{path,message}]})
const text=(name:string,label:string,maxLength=200):Field=>({name,label,type:'text',maxLength})
const linkFields=(required=false):Field[]=>[{name:'title',label:'Label',type:'text',maxLength:200,required},{name:'href',label:'Destination',type:'text',maxLength:2000,required,validate:contentLinkError},{name:'description',label:'Description',type:'textarea',maxLength:2000},{name:'icon',type:'text',access:{create:adminField,update:({req})=>isCmsEditor({req})},admin:{hidden:true,readOnly:true}}]
const links=(name:string,label:string,dbName:string):Field=>({name,label,dbName,type:'array',maxRows:100,fields:linkFields(true)})
const cleanLink=(value:any)=>value?Object.fromEntries(['id','title','href','description','icon'].filter(k=>value[k]!==null&&value[k]!==undefined&&(k!=='icon'||value[k]!=='')).map(k=>[k,value[k]])):value
export function navigationPublicDoc(doc:any){
 const out:any={...doc}
 out.header=(doc.header||[]).map((row:any)=>{const next={...row};if(!next.href)delete next.href;if(!next.panelVariant)delete next.panelVariant;if(next.sections?.length)next.sections=next.sections.map((s:any)=>({...s,links:(s.links||[]).map(cleanLink)}));else delete next.sections;if(next.links?.length)next.links=next.links.map(cleanLink);else delete next.links;if(next.featured?.title||next.featured?.href)next.featured=cleanLink(next.featured);else delete next.featured;return next})
 out.footerColumns=(doc.footerColumns||[]).map((r:any)=>({...r,links:(r.links||[]).map(cleanLink)}))
 for(const k of ['legal','social'])out[k]=(doc[k]||[]).map(cleanLink)
 out.actions=Object.fromEntries(['login','demo','signUp'].map(k=>[k,cleanLink(doc.actions?.[k])]))
 return out
}
export function navigationRevision(doc:any){const d=navigationPublicDoc(doc);return createHash('sha256').update(JSON.stringify(canonicalWebsiteValue(Object.fromEntries(['contractVersion','header','footerColumns','legal','social','contact','actions'].map(k=>[k,d[k]]))))).digest('hex')}
export const WebsiteNavigation:GlobalConfig={
 slug:'website-navigation',label:'Website navigation',access:{read:({req})=>isCmsEditor({req})||req.query?.draft!==true&&req.query?.draft!=='true',update:isCmsEditor,readVersions:isCmsEditor},versions:{drafts:true},admin:{description:'Edit the header, footer, links and contact details.',preview:()=>process.env.WEBSITE_PAGE_PREVIEW_ENABLED==='1'?'https://resources-cms-staging.smoothhiring.com/cms-preview/navigation':null},
 fields:[{name:'contractVersion',type:'text',defaultValue:'website.navigation.v1',required:true,access:{create:adminField,update:adminField},admin:{hidden:true}},
 {type:'tabs',tabs:[
  {label:'Header',fields:[{name:'header',dbName:'nav_hdr',label:'Menu items',type:'array',maxRows:20,fields:[text('title','Label'),{name:'href',label:'Destination',type:'text',maxLength:2000,validate:contentLinkError},{name:'panelVariant',type:'select',options:['product','solutions','resources'],access:{create:adminField,update:({req})=>isCmsEditor({req})},admin:{hidden:true,readOnly:true}},{name:'sections',dbName:'nav_sec',label:'Menu groups',type:'array',maxRows:20,fields:[text('title','Heading'),links('links','Links','nav_sec_lnk')]},links('links','Additional links','nav_hdr_lnk'),{name:'featured',label:'Featured link',type:'group',fields:linkFields()}]}]},
  {label:'Footer',fields:[{name:'footerColumns',dbName:'nav_ftr',label:'Footer columns',type:'array',maxRows:20,fields:[text('title','Heading'),links('links','Links','nav_ftr_lnk')]},links('legal','Legal links','nav_legal'),links('social','Social links','nav_social')]},
  {label:'Contact',fields:[{name:'contact',type:'group',fields:[text('phone','Phone'),{name:'phoneHref',label:'Phone link',type:'text',maxLength:2000,validate:contentLinkError},{name:'email',type:'email',required:true,validate:(v:unknown)=>typeof v==='string'&&v.length<=300&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)||'Enter a valid email address.'},{name:'address',type:'textarea',maxLength:2000}]}]},
  {label:'Buttons',fields:[{name:'actions',type:'group',fields:['login','demo','signUp'].map(name=>({name,label:name==='login'?'Log in':name==='demo'?'Book a demo':'Sign up',type:'group',fields:linkFields(true)}))}]}
 ]},
 {name:'contentRevision',type:'text',virtual:true,admin:{hidden:true},hooks:{afterRead:[({data})=>navigationRevision(data||{})]}},
 {name:'sourceImport',type:'json',access:{read:adminField,create:adminField,update:({req})=>isCmsEditor({req})},admin:{hidden:true,readOnly:true}}],
 hooks:{beforeOperation:[recordNativeDraftOperation],beforeChange:[async({data,originalDoc,req})=>{
  for(const key of ['header','footerColumns','legal','social','contact','actions'])if(data[key]!==undefined)validateWebsiteEditorial(data[key],key)
  if(data._status==='published'&&!isNativeDraftRequest(req)&&process.env.WEBSITE_PAGE_PUBLICATION_SCOPE!=='pages')throw error('_status','Save a draft while website navigation publishing is prepared.')
 if(!isNativeDraftRequest(req)&&data._status==='draft'){
  const published:any=await req.payload.findGlobal({slug:'website-navigation',draft:false,depth:0,overrideAccess:true,req})
  if(published._status==='published')throw error('_status','Save a draft while the current navigation stays published.')
 }
 if((data.contractVersion??originalDoc?.contractVersion)!=='website.navigation.v1')throw error('contractVersion','Use the website navigation format.')
  if(originalDoc?._status==='published'&&data._status==='draft'&&!isNativeDraftRequest(req))throw error('_status','Save a draft while the current navigation stays published.')
  if(!isCmsAdmin({req})&&originalDoc){
   const trusted:any=await (req.payload as any).findGlobal({slug:'website-navigation',draft:true,depth:0,overrideAccess:true,req});data.sourceImport=trusted.sourceImport
   const old=new Map<string,any>();const gather=(v:any)=>{if(Array.isArray(v))v.forEach(gather);else if(v&&typeof v==='object'){if(v.id)old.set(String(v.id),v);Object.values(v).forEach(gather)}};gather(trusted)
   const enforce=(v:any)=>{if(Array.isArray(v))v.forEach(enforce);else if(v&&typeof v==='object'){const prior=v.id?old.get(String(v.id)):undefined;for(const k of ['icon','panelVariant']){if(prior){if(v[k]&&v[k]!==prior[k])throw error(k,'Keep the existing menu style.');if(prior[k]!==undefined)v[k]=prior[k]}else if(v[k])throw error(k,'Add a new link with the default style.')};Object.values(v).forEach(enforce)}}
   for(const k of ['header','footerColumns','legal','social'])if(data[k])enforce(data[k])
  }
  return data
 }],afterRead:[({doc})=>{const d=navigationPublicDoc(doc);return{...d,contentRevision:navigationRevision(d)}}],afterChange:[async({doc,req})=>{
  if(isNativeDraftRequest(req)||doc._status!=='published')return doc
  const revision=navigationRevision(doc),eventKey=createHash('sha256').update(JSON.stringify({global:'website-navigation',updatedAt:doc.updatedAt,revision})).digest('hex')
  for(const collection of ['website-page-publications','resource-publications']){const found=await req.payload.find({collection:collection as any,where:{eventKey:{equals:eventKey}},depth:0,limit:1,overrideAccess:true,req});if(!found.docs.length)await req.payload.create({collection:collection as any,data:{kind:'job',eventKey,state:'pending',resourceId:'website-navigation',operation:'publish',resourceRevision:revision,publishedPath:null,previousPublishedPath:null,availableAt:new Date(Date.now()+2000).toISOString(),attempts:0},overrideAccess:true,depth:0,req})}
  return doc
 }]}
}
