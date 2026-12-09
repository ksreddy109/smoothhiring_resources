import type { PayloadRequest } from 'payload'
import { isCmsAdmin } from './cms-access.ts'

// Server-only capability: editor input cannot supply a reference for another request.
const articleReferences = new WeakMap<object, { id: string; content: any }>()
export const initialArticleReference = (req: object, id: unknown) => {
  const reference = articleReferences.get(req)
  return reference?.id === String(id) ? reference : undefined
}
async function withArticleReference<T>(req: PayloadRequest, doc: any, operation: () => Promise<T>): Promise<T> {
  if (!isCmsAdmin({ req }) || !doc.id) throw new Error('Administrator and existing initial document required')
  const previous = articleReferences.get(req)
  articleReferences.set(req, { id: String(doc.id), content: doc.article?.content })
  try { return await operation() } finally {
    if (previous) articleReferences.set(req, previous)
    else articleReferences.delete(req)
  }
}
const fields = ['contractVersion', 'slug', 'path', 'title', 'pageFamily', 'templateKey', 'templatePath', 'templateSource', 'hero', 'logosHeading', 'sections', 'tour', 'contentSections', 'article', 'meta', 'sourceImport']
const editorialData = (doc: any) => Object.fromEntries(fields.filter(key => doc[key] !== undefined).map(key => [key, structuredClone(doc[key])]))

/** Caller must pin the approved baseline and hold the parent/version rows in one native transaction. */
export async function publishApprovedInitialRecord(req: PayloadRequest, baseline: any) {
  if (!isCmsAdmin({ req }) || !req.transactionID || baseline.contractVersion !== 'website.page.v1' || baseline.path === '/') throw new Error('Transactional administrator admission of a non-Home initial page required')
  const latest: any = await req.payload.findByID({ collection: 'website-pages', id: baseline.id, draft: true, depth: 0, overrideAccess: false, req })
  if (latest.sourceImport?.sourceRecordSHA256 !== baseline.sourceImport?.sourceRecordSHA256) throw new Error('Initial source lineage changed; review before admission')
  const retainDraft = latest._status === 'draft' && latest.contentRevision !== baseline.contentRevision
  const cloneable = baseline.pageFamily === 'article' || ['ordinary-section', 'designed-product', 'industry'].includes(baseline.templateKey)
  const existing: any = await req.payload.findByID({ collection: 'website-pages', id: baseline.id, draft: false, depth: 0, overrideAccess: false, req })
  if (existing._status === 'published') {
    if (existing.contentRevision !== baseline.contentRevision) throw new Error('An editor published a different version; review rather than replace it')
    return { id: baseline.id, path: baseline.path, publishedRevision: baseline.contentRevision, retainedHumanDraft: retainDraft, draftRevision: retainDraft ? latest.contentRevision : null, alreadyPublished: true }
  }
  const published: any = await withArticleReference(req, baseline, () => req.payload.update({ collection: 'website-pages', id: baseline.id, draft: false, depth: 0, overrideAccess: false, overrideLock: false, req, data: { ...editorialData(baseline), allowTemplateClone: cloneable, _status: 'published' } }))
  if (published.contentRevision !== baseline.contentRevision) throw new Error('Approved publication revision mismatch')
  if (retainDraft) {
    const restored: any = await withArticleReference(req, latest, () => req.payload.update({ collection: 'website-pages', id: baseline.id, draft: true, depth: 0, overrideAccess: false, overrideLock: false, req, data: { ...editorialData(latest), allowTemplateClone: latest.allowTemplateClone, _status: 'draft' } }))
    if (restored.contentRevision !== latest.contentRevision || restored._status !== 'draft') throw new Error('Pending editor draft was not preserved')
  }
  const publicDoc: any = await req.payload.findByID({ collection: 'website-pages', id: baseline.id, draft: false, depth: 0, overrideAccess: false, req })
  if (publicDoc._status !== 'published' || publicDoc.contentRevision !== baseline.contentRevision) throw new Error('Published initial baseline readback mismatch')
  return { id: baseline.id, path: baseline.path, publishedRevision: baseline.contentRevision, retainedHumanDraft: retainDraft, draftRevision: retainDraft ? latest.contentRevision : null }
}

/** Initial navigation uses the same baseline/draft split; its publish hook queues both families. */
export async function publishApprovedInitialNavigation(req: PayloadRequest, baseline: any) {
  if (!isCmsAdmin({ req }) || !req.transactionID || baseline.contractVersion !== 'website.navigation.v1') throw new Error('Transactional administrator navigation admission required')
  const latest: any = await req.payload.findGlobal({ slug: 'website-navigation', draft: true, depth: 0, overrideAccess: false, req })
  const existing: any = await req.payload.findGlobal({ slug: 'website-navigation', draft: false, depth: 0, overrideAccess: false, req })
  const retainDraft = latest._status === 'draft' && latest.contentRevision !== baseline.contentRevision
  if (existing._status === 'published') {
    if (existing.contentRevision !== baseline.contentRevision) throw new Error('An editor published different navigation; review rather than replace it')
    return { publishedRevision: baseline.contentRevision, retainedHumanDraft: retainDraft, alreadyPublished: true }
  }
  const pick = (doc: any) => Object.fromEntries(['contractVersion', 'header', 'footerColumns', 'legal', 'social', 'contact', 'actions', 'sourceImport'].filter(key => doc[key] !== undefined).map(key => [key, structuredClone(doc[key])]))
  const published: any = await req.payload.updateGlobal({ slug: 'website-navigation', draft: false, depth: 0, overrideAccess: false, overrideLock: false, req, data: { ...pick(baseline), _status: 'published' } })
  if (published.contentRevision !== baseline.contentRevision) throw new Error('Approved navigation publication mismatch')
  if (retainDraft) {
    const restored: any = await req.payload.updateGlobal({ slug: 'website-navigation', draft: true, depth: 0, overrideAccess: false, overrideLock: false, req, data: { ...pick(latest), _status: 'draft' } })
    if (restored.contentRevision !== latest.contentRevision || restored._status !== 'draft') throw new Error('Pending navigation draft was not preserved')
  }
  return { publishedRevision: baseline.contentRevision, retainedHumanDraft: retainDraft, draftRevision: retainDraft ? latest.contentRevision : null }
}
