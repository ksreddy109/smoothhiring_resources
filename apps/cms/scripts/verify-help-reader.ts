/** Verify the website reader against the disposable local Payload database. */
import {pathToFileURL} from 'node:url'
import {getPayload} from 'payload'
import config from '../src/payload.config.ts'

const uri = new URL(process.env.DATABASE_URI || 'postgresql://invalid')
if (uri.hostname !== '127.0.0.1' || uri.port !== '25439' || uri.pathname !== '/postgres') throw new Error('Disposable local test database required')
if (!process.argv[2]) throw new Error('Website Help reader path required')
const {capturePublishedHelp,verifyPublishedHelp,hasHelpCollection} = await import(pathToFileURL(process.argv[2]).href)
const payload = await getPayload({config})
try {
  for (const route of ['/help','/help/interviews','/help/getting-started','/help/getting-started/tasks']) {
    const found = await payload.find({collection:'help-pages',draft:true,overrideAccess:true,where:{route:{equals:route}},limit:2})
    if (found.totalDocs !== 1) throw new Error(`Expected one Help draft: ${route}`)
    await payload.update({collection:'help-pages',id:found.docs[0].id,draft:false,overrideAccess:true,data:{_status:'published'}})
  }
  const session = {payload,assertIdentity:async()=>{}}
  if (!hasHelpCollection(session)) throw new Error('Help collection not detected')
  const capture = await capturePublishedHelp({session,policy:{database:{}}})
  const snapshot = JSON.parse(capture.bytes)
  if (snapshot.pages.length !== 2 || snapshot.groups.length !== 3) throw new Error('Published Help counts differ')
  await verifyPublishedHelp({bytes:capture.bytes,session,policy:{database:{}}})
  const sample = await payload.find({collection:'help-pages',draft:false,overrideAccess:true,where:{route:{equals:'/help/interviews/manage-interviews'}},limit:1})
  await payload.update({collection:'help-pages',id:sample.docs[0].id,draft:false,overrideAccess:true,data:{title:'QA changed title',_status:'published'}})
  let rejected = false
  try { await verifyPublishedHelp({bytes:capture.bytes,session,policy:{database:{}}}) } catch { rejected = true }
  if (!rejected) throw new Error('Advanced Help was not rejected')
  console.log(JSON.stringify({publishedPages:2,publishedGroups:3,driftRejected:true,status:'passed'}))
} finally { await payload.destroy() }
process.exit(0)
