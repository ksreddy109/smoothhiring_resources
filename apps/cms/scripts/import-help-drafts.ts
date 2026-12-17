/** Import the reviewed public Help export as drafts only. Never overwrites a record. */
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { getPayload } from 'payload'
import config from '../src/payload.config.ts'
import { toCmsDocuments } from '../../../tools/help-import/prepare-public-help.mjs'

const uri = new URL(process.env.DATABASE_URI || 'postgresql://invalid')
if (uri.hostname !== 'staging-restored-2023-11-24.cebnkf7xfvrc.us-east-1.rds.amazonaws.com' || uri.pathname !== '/resource_cms_local_dev' || uri.username !== 'resource_cms_local_service') throw new Error('Reviewed website CMS database required')
const input='/Volumes/Lexar/website-seo-w6-20261216/help-website-integration/help-import-with-redirects.candidate.json'
const bytes=fs.readFileSync(input)
if(createHash('sha256').update(bytes).digest('hex')!=='11991b5ed1eb93be187ac5c48e6e6475c878826145ff1188ecc441dfe8661ecc')throw new Error('Help import input changed')
const docs=toCmsDocuments(JSON.parse(bytes.toString('utf8')))
if(docs.length!==348)throw new Error('Unexpected Help import size')
const journal='/Volumes/Lexar/website-seo-w6-20261216/help-website-integration/cms-draft-import.jsonl'
const payload=await getPayload({config})
const normalize=(v:unknown)=>v===undefined||v===null||v===''?null:v
let created=0,existing=0
try {
 for(const data of docs){
  const found=await payload.find({collection:'help-pages',where:{route:{equals:data.route}},draft:true,overrideAccess:true,depth:0,limit:2})
  if(found.totalDocs>1)throw new Error('Duplicate Help route '+data.route)
  if(found.totalDocs===1){
   const row:any=found.docs[0]
   for(const [key,value] of Object.entries(data)){
    const actual=normalize(row[key]), expected=normalize(value)
    if(key==='sourcePublishedAt' && actual && expected){if(new Date(String(actual)).toISOString()!==new Date(String(expected)).toISOString())throw new Error('Existing Help draft differs '+data.route+' '+key)}
    else if(actual!==expected)throw new Error('Existing Help draft differs '+data.route+' '+key)
   }
   existing++;continue
  }
  fs.appendFileSync(journal,JSON.stringify({route:data.route,action:'create-draft',phase:'intent'})+'\n')
  const row=await payload.create({collection:'help-pages',draft:true,overrideAccess:true,data:data as any})
  fs.appendFileSync(journal,JSON.stringify({route:data.route,action:'create-draft',phase:'created',id:row.id})+'\n')
  created++
 }
 const all=await payload.find({collection:'help-pages',draft:true,overrideAccess:true,limit:1,depth:0})
 if(all.totalDocs!==348)throw new Error('Unexpected final Help record count')
 console.log(JSON.stringify({created,existing,total:all.totalDocs,status:'drafts-imported'}))
} finally {await payload.destroy()}
process.exit(0)
