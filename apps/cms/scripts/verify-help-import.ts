/** Disposable local verification only. This is not a production import command. */
import fs from 'node:fs'
import { getPayload } from 'payload'
import config from '../src/payload.config.ts'

const uri = new URL(process.env.DATABASE_URI || 'postgresql://invalid')
if (uri.hostname !== '127.0.0.1' || uri.port !== '25439' || uri.pathname !== '/postgres') throw new Error('Disposable local test database required')
const file = process.argv[2]
if (!file) throw new Error('Prepared Help import required')
const source = JSON.parse(fs.readFileSync(file, 'utf8'))
if (source.version !== 'website-help-import.v1' || source.pages.length !== 310 || source.groups.length !== 38) throw new Error('Unexpected Help import')
const payload = await getPayload({ config })
try {
  for (const g of source.groups) {
    await payload.create({ collection: 'help-pages', draft: true, overrideAccess: true, data: {
      route: g.route, space: g.space, title: g.title, isGroup: true, parentRoute: g.parent, order: g.order, redirect: g.redirect,
    } })
  }
  for (const p of source.pages) {
    await payload.create({ collection: 'help-pages', draft: true, overrideAccess: true, data: {
      route: p.route, space: p.space, title: p.title, isGroup: false, parentRoute: p.parent, order: p.order,
      description: p.description, seoTitle: p.seoTitle, seoDescription: p.seoDescription,
      sourcePublishedAt: p.publishedAt, markdown: p.markdown, sourceHtml: p.sourceHtml,
      sourceMarkdownSHA256: p.sourceMarkdownSHA256, sourceResponseSHA256: p.sourceResponseSHA256,
    } })
  }
  const found = await payload.find({ collection: 'help-pages', draft: true, overrideAccess: true, limit: 400, depth: 0 })
  if (found.totalDocs !== 348) throw new Error('Imported record count differs')
  const actual = new Map(found.docs.map(doc => [doc.route, doc]))
  for (const p of source.pages) {
    const doc = actual.get(p.route)
    if (!doc || doc.markdown !== p.markdown || doc.sourceHtml !== p.sourceHtml || doc.parentRoute !== p.parent) throw new Error(`Article mismatch: ${p.route}`)
  }
  for (const g of source.groups) {
    const doc = actual.get(g.route)
    if (!doc || doc.redirect !== g.redirect || doc.parentRoute !== g.parent) throw new Error(`Group mismatch: ${g.route}`)
  }
  const publicRecords = await payload.find({ collection: 'help-pages', overrideAccess: false, limit: 1 })
  if (publicRecords.totalDocs !== 0) throw new Error('Draft content unexpectedly public')
  const sample = actual.get('/help/interviews/manage-interviews')
  if (!sample) throw new Error('Sample article unavailable')
  await payload.update({collection:'help-pages',id:sample.id,draft:false,overrideAccess:true,data:{_status:'published'}})
  const jobs = await payload.find({collection:'website-page-publications',where:{resourceId:{equals:`help:${sample.id}`}},overrideAccess:true,limit:10})
  if (jobs.totalDocs !== 1 || jobs.docs[0].publishedPath !== sample.route) throw new Error('Help publication event missing')
  await payload.update({collection:'help-pages',id:sample.id,draft:true,overrideAccess:true,data:{title:'QA draft title'}})
  const afterDraft = await payload.find({collection:'website-page-publications',where:{resourceId:{equals:`help:${sample.id}`}},overrideAccess:true,limit:10})
  if (afterDraft.totalDocs !== 1) throw new Error('Draft unexpectedly queued a release')
  console.log(JSON.stringify({ pages: 310, groups: 38, draftsImported: 348, initialPublicRecords: 0, publicationEvents: 1, draftEvents: 0, status: 'passed' }))
} finally {
  await payload.destroy()
}
process.exit(0)
