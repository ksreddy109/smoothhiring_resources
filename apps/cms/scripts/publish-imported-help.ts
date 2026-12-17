/** Publish only the exact imported Help drafts, without changing their contents. */
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {getPayload} from 'payload'
import config from '../src/payload.config.ts'
import {toCmsDocuments} from '../../../tools/help-import/prepare-public-help.mjs'

const uri=new URL(process.env.DATABASE_URI||'postgresql://invalid')
if(uri.hostname!=='staging-restored-2023-11-24.cebnkf7xfvrc.us-east-1.rds.amazonaws.com'||uri.pathname!=='/resource_cms_local_dev'||uri.username!=='resource_cms_local_service')throw Error('Reviewed website CMS database required')
const base='/Volumes/Lexar/website-seo-w6-20261216/help-website-integration/'
const bytes=fs.readFileSync(base+'help-import-with-redirects.candidate.json')
if(createHash('sha256').update(bytes).digest('hex')!=='11991b5ed1eb93be187ac5c48e6e6475c878826145ff1188ecc441dfe8661ecc')throw Error('Help import input changed')
const expected=toCmsDocuments(JSON.parse(bytes.toString('utf8')))
const payload=await getPayload({config})
const norm=(x:unknown)=>x===undefined||x===null||x===''?null:x
function record(value:unknown){const fd=fs.openSync(base+'cms-publish-journal.jsonl','a',0o600);try{fs.writeSync(fd,JSON.stringify(value)+'\n');fs.fsyncSync(fd)}finally{fs.closeSync(fd)}}
try {
 const found=await payload.find({collection:'help-pages',draft:true,overrideAccess:true,depth:0,limit:400,sort:'route'})
 if(found.totalDocs!==348||found.docs.length!==348||expected.length!==348)throw Error('Help draft inventory changed')
 const byRoute=new Map(found.docs.map((row:any)=>[row.route,row]))
 for(const doc of expected){const row:any=byRoute.get(doc.route);if(!row||row._status!=='draft')throw Error('Help draft status changed '+doc.route)
  for(const [key,value] of Object.entries(doc)){const a=norm(row[key]),b=norm(value);if(key==='sourcePublishedAt'&&a&&b){if(new Date(String(a)).toISOString()!==new Date(String(b)).toISOString())throw Error('Help draft changed '+doc.route+' '+key)}else if(a!==b)throw Error('Help draft changed '+doc.route+' '+key)}
 }
 let count=0
 for(const doc of expected){const row:any=byRoute.get(doc.route);record({route:doc.route,id:row.id,phase:'intent'});const result=await payload.update({collection:'help-pages',id:row.id,draft:false,overrideAccess:true,data:{_status:'published'}});if(result._status!=='published')throw Error('Publication response differs '+doc.route);record({route:doc.route,id:row.id,phase:'published'});count++}
 console.log(JSON.stringify({published:count,status:'cms-published'}))
}finally{await payload.destroy()}
process.exit(0)
