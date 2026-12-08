import { createHash } from 'node:crypto'
import { ValidationError, type Field, type CollectionConfig, type Where } from 'payload'
import { adminField, isCmsAdmin, isCmsEditor } from '../lib/cms-access.ts'
const hash=(v:unknown)=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
const canonical=(v:any):any=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).filter(k=>k!=='id').sort().map(k=>[k,canonical(v[k])])):v
export const homeContentRevision=(doc:any)=>hash(canonical(Object.fromEntries(['contractVersion','slug','path','hero','logosHeading','sections','tour','meta'].map(k=>[k,doc[k]]))))
const text=(name:string,label?:string,maxLength=1000):Field=>({name,label,type:'text',maxLength})
const paragraphs=(name:string,label?:string):Field=>({name,label,type:'array',maxRows:20,fields:[{name:'text',type:'textarea',required:true,maxLength:5000},links('inlineLinks','Links within this paragraph')]})
export const safeMarketingLink=(v:unknown)=>{
 if(v===undefined||v===null||v==='')return true
 if(typeof v!=='string'||v.length>1500||/[\u0000-\u0020\\]/.test(v))return 'Use a website page, section link or approved demo link.'
 if(v.startsWith('#'))return /^#[A-Za-z][A-Za-z0-9_-]*$/.test(v)||'Use a valid section link.'
 if(v.startsWith('/')&&!v.startsWith('//'))return true
 try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&['smoothhiring.com','www.smoothhiring.com','v2.smoothhiring.com','app.smoothhiring.com'].includes(u.hostname)||u.protocol==='https:'&&u.hostname==='calendly.com'&&u.pathname==='/admin-1ue9/30min'&&!u.username&&!u.password||'Use a SmoothHiring page or the existing demo link.'}catch{return 'Use a valid website link.'}
}
const links=(name:string,label?:string,maxRows=6):Field=>({name,label,type:'array',maxRows,fields:[{name:'label',type:'text',required:true,maxLength:200},{name:'href',type:'text',required:true,maxLength:1500,validate:safeMarketingLink}]})
const section=(name:string,label:string):Field=>({name,label,type:'group',fields:[text('title','Heading',300),paragraphs('intro','Introduction'),paragraphs('body','Paragraphs'),{name:'items',label:'Cards and steps',type:'array',maxRows:10,fields:[{name:'key',type:'text',required:true,access:{create:adminField,update:({req})=>isCmsEditor({req})},admin:{readOnly:true,hidden:true}},text('title','Heading',300),paragraphs('body','Paragraphs'),links('links','Buttons and links')]},links('links','Buttons and links')]})
export const WebsitePages:CollectionConfig={
 slug:'website-pages',dbName:'site_pages',labels:{singular:'Website page',plural:'Website pages'},
 access:{read:({req}):true|Where=>isCmsEditor({req})?true:{_status:{equals:'published'}},create:isCmsAdmin,update:isCmsEditor,delete:isCmsAdmin,readVersions:isCmsEditor},
 admin:{preview:(doc)=>process.env.WEBSITE_HOME_PREVIEW_ENABLED==='1'&&doc.slug==='home'?'https://resources-cms-staging.smoothhiring.com/cms-preview/home':null,useAsTitle:'title',defaultColumns:['title','slug','updatedAt'],description:'Edit Home headings, paragraphs, buttons and search details. Save a draft to review changes before publishing.'},
 versions:{drafts:true},
 fields:[
  {name:'contractVersion',type:'text',defaultValue:'home.editor.v1',required:true,access:{create:adminField,update:adminField},admin:{hidden:true}},
  {name:'slug',type:'select',options:[{label:'Home',value:'home'}],defaultValue:'home',unique:true,required:true,access:{create:adminField,update:adminField},admin:{readOnly:true}},
  {name:'path',type:'text',defaultValue:'/',required:true,access:{create:adminField,update:adminField},admin:{hidden:true}},
  {name:'title',type:'text',defaultValue:'Home',required:true,maxLength:200,admin:{description:'Page name in the editor.'}},
  {type:'tabs',tabs:[
   {label:'Hero',fields:[{name:'hero',label:'Homepage introduction',type:'group',fields:[text('eyebrow','Introductory label',200),text('mobileEyebrow','Short mobile label',150),text('title','Main heading',300),{name:'description',label:'Introduction',type:'textarea',maxLength:3000},text('reach','Distribution label',200),links('actions','Buttons',2)]},text('logosHeading','Customer logo heading',300)]},
   {label:'Sections',fields:[{name:'sections',type:'group',fields:[section('choice','Choose your tools'),section('hiring','Hiring overview'),section('hr','HR overview'),section('proof','Customer stories'),section('setup','Setup approach'),{name:'faq',label:'Questions',type:'group',fields:[text('title','Heading',300),paragraphs('intro','Introduction'),{name:'questions',type:'array',maxRows:20,fields:[{name:'question',type:'text',required:true,maxLength:500},{name:'answer',type:'textarea',required:true,maxLength:5000}]},links('links','Supporting links')]},section('final','Final invitation')]}]},
   {label:'Tour invitation',fields:[{name:'tour',type:'group',fields:[text('eyebrow','Introductory label',200),text('title','Heading',300),{name:'description',type:'textarea',maxLength:3000},text('buttonLabel','Button label',200),{name:'buttonHref',label:'Button destination',type:'text',validate:safeMarketingLink},text('demoLabel','Demo label',200)]}]},
   {label:'SEO',fields:[{name:'meta',label:'Search and social details',type:'group',fields:[text('title','Search title',300),{name:'description',label:'Search description',type:'textarea',maxLength:1000},text('socialTitle','Social title',300),{name:'socialDescription',label:'Social description',type:'textarea',maxLength:1000},{name:'socialImageUrl',label:'Social image path',type:'text',maxLength:1500,validate:safeMarketingLink},text('socialImageAlt','Social image description',500)]}]}
  ]},
  {name:'contentRevision',type:'text',virtual:true,admin:{hidden:true},hooks:{afterRead:[({data})=>homeContentRevision(data||{})]}},
  {name:'publicationStatus',label:'Website update',type:'text',virtual:true,access:{read:({req})=>isCmsEditor({req})},admin:{readOnly:true,position:'sidebar'},hooks:{afterRead:[async({req,data})=>{if(!isCmsEditor({req})||!data?.id)return undefined;const jobs=await req.payload.find({collection:'website-page-publications' as any,where:{and:[{kind:{equals:'job'}},{resourceId:{equals:String(data.id)}}]},sort:'-id',limit:1,depth:0,overrideAccess:true,req});const state=(jobs.docs[0] as any)?.state;return state==='completed'?'Published to staging':state==='pending'||state==='retry'?'Queued for website update':state==='building'||state==='releasing'?'Updating website':state==='attention'||state==='failed'?'Update needs attention':'No website update queued'}]}},
  {name:'sourceImport',type:'json',access:{read:adminField,create:adminField,update:({req})=>isCmsEditor({req})},admin:{hidden:true,readOnly:true}}
 ],
 hooks:{beforeChange:[async({data,originalDoc,req})=>{
  if(originalDoc?._status==='published'&&data._status==='draft'&&req.query?.draft!=='true'&&req.query?.draft!==true)throw new ValidationError({errors:[{path:'_status',message:'Save a draft to prepare changes while Home stays published.'}]})
  if((data.slug??originalDoc?.slug)!=='home'||(data.path??originalDoc?.path)!=='/'||(data.contractVersion??originalDoc?.contractVersion)!=='home.editor.v1')throw new ValidationError({errors:[{path:'slug',message:'This editor is for the Home page.'}]})
  if(!isCmsAdmin({req})&&originalDoc){
   const trusted:any=await req.payload.findByID({collection:'website-pages',id:originalDoc.id,draft:false,depth:0,overrideAccess:true,req})
   const merged={...originalDoc.sections,...data.sections}
   for(const group of ['choice','hiring','hr','proof','setup','final']){
    merged[group]={...originalDoc.sections?.[group],...data.sections?.[group]}
    const originalRows=trusted.sections?.[group]?.items||[],rows=merged[group]?.items||[]
    if(rows.length!==originalRows.length||rows.some((row:any,index:number)=>String(row.id)!==String(originalRows[index].id)))throw new ValidationError({errors:[{path:`sections.${group}.items`,message:'Keep the existing cards and their order.'}]})
    for(let index=0;index<rows.length;index++){const expected=originalRows[index].key;if(!expected||rows[index].key&&rows[index].key!==expected)throw new ValidationError({errors:[{path:`sections.${group}.items`,message:'Keep the existing card identity.'}]});rows[index].key=expected}
   }
   data.sections=merged
   // Native draft versions need the protected metadata supplied; denying nested field updates drops it.
   // Editor input never defines these values: they come from the trusted published record.
   data.sourceImport=trusted.sourceImport??originalDoc.sourceImport
  }
  return data
 }],afterChange:[async({doc,previousDoc,req})=>{
  if(req.query?.draft==='true'||req.query?.draft===true||doc._status!=='published')return doc
  const revision=homeContentRevision(doc)
  const eventKey=hash({id:doc.id,updatedAt:doc.updatedAt,revision});const existing=await req.payload.find({collection:'website-page-publications' as any,where:{eventKey:{equals:eventKey}},limit:1,depth:0,overrideAccess:true,req})
  if(!existing.docs.length)await req.payload.create({collection:'website-page-publications' as any,data:{kind:'job',eventKey,state:'pending',resourceId:String(doc.id),operation:'publish',resourceRevision:revision,publishedPath:'/',previousPublishedPath:previousDoc?._status==='published'?'/':null,availableAt:new Date(Date.now()+2000).toISOString(),attempts:0},depth:0,overrideAccess:true,req})
  return doc
 }]}
}
