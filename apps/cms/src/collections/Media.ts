import { createHash } from 'node:crypto'
import type { CollectionConfig } from 'payload'
import { isCmsAdmin, isCmsEditor } from '../lib/cms-access.ts'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
    create: ({ req }) => process.env.CMS_MEDIA_WRITE_ENABLED === '1' && isCmsEditor({ req }),
    update: ({ req }) => process.env.CMS_MEDIA_WRITE_ENABLED === '1' && isCmsEditor({ req }),
    delete: isCmsAdmin,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: 'caption',
      type: 'text',
    },
  ],
  hooks: { afterChange: [async ({ doc, operation, req }) => {
    if (operation !== 'update' || process.env.WEBSITE_PAGE_PUBLICATION_SCOPE !== 'pages') return doc
    const revision = createHash('sha256').update(JSON.stringify({ id: doc.id, filename: doc.filename, updatedAt: doc.updatedAt, mimeType: doc.mimeType, filesize: doc.filesize, alt: doc.alt })).digest('hex')
    const eventKey = 'media:' + revision
    for (const collection of ['website-page-publications', 'resource-publications']) {
      const found = await req.payload.find({ collection: collection as any, where: { eventKey: { equals: eventKey } }, limit: 1, depth: 0, overrideAccess: true, req })
      if (!found.docs.length) await req.payload.create({ collection: collection as any, data: { kind: 'job', eventKey, state: 'pending', resourceId: 'media:' + doc.id, operation: 'publish', resourceRevision: revision, publishedPath: null, previousPublishedPath: null, availableAt: new Date(Date.now() + 2000).toISOString(), attempts: 0 }, overrideAccess: true, depth: 0, req })
    }
    return doc
  }] },
  upload: { staticDir: process.env.CMS_MEDIA_DIR || 'media', mimeTypes: ['image/*', 'application/pdf'], },
}
