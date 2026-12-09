import { createHash } from 'node:crypto'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const pathOf = (doc: any) => `/resources/${doc.urlPath ? doc.urlPath + '/' : ''}`
async function enqueue(req: PayloadRequest, doc: any, previousDoc: any, deleted = false) {
  if (req.query?.draft === 'true' || req.query?.draft === true) return
  const prior = await req.payload.find({ collection: 'resource-publications' as any, where: { and: [{ kind: { equals: 'job' } }, { resourceId: { equals: String(doc.id) } }] }, sort: '-id', limit: 1, depth: 0, overrideAccess: true, req })
  const last = prior.docs[0] as any
  const previousPublishedPath = last ? last.publishedPath ?? null : previousDoc?._status === 'published' ? pathOf(previousDoc) : null
  const publishedPath = !deleted && doc._status === 'published' ? pathOf(doc) : null
  if (!publishedPath && !previousPublishedPath) return
  const operation = deleted ? 'delete' : publishedPath ? 'publish' : 'unpublish'
  const revision = hash({ path: publishedPath, title: doc.title, content: doc.content, details: doc.resourceDetails, meta: doc.meta, h1: doc.h1, description: doc.description, subheadline: doc.subheadline })
  const eventKey = hash({ id: String(doc.id), operation, updatedAt: doc.updatedAt, revision, previousPublishedPath })
  const existing = await req.payload.find({ collection: 'resource-publications' as any, where: { eventKey: { equals: eventKey } }, limit: 1, depth: 0, overrideAccess: true, req })
  if (existing.docs.length) return
  // The SAME req carries Payload's active transaction. A failed enqueue rolls back publication.
  await req.payload.create({ collection: 'resource-publications' as any, data: { kind: 'job', eventKey, state: 'pending', resourceId: String(doc.id), operation, resourceRevision: revision, publishedPath, previousPublishedPath, availableAt: new Date(Date.now() + 2000).toISOString(), attempts: 0 }, depth: 0, overrideAccess: true, req })
}
export const queueResourcePublication: CollectionAfterChangeHook = async ({ req, doc, previousDoc }) => { await enqueue(req, doc, previousDoc); return doc }
export const queueResourceWithdrawal: CollectionAfterDeleteHook = async ({ req, doc }) => { await enqueue(req, doc, doc, true); return doc }
