import type { CollectionConfig, Where } from 'payload'
import { ValidationError } from 'payload'
import { createHash } from 'node:crypto'
import { publishLocalWebsite } from '../lib/local-website-publish.ts'
import { adminField, isCmsAdmin, isCmsEditor } from '../lib/cms-access.ts'
import { recordNativeDraftOperation, isNativeDraftRequest, rememberPublishedPath, publishedPathBeforeChange } from '../lib/native-draft.ts'

const validRoute = (value: unknown): boolean =>
  typeof value === 'string' && /^\/(?:help|hrms|lms)(?:\/[a-z0-9_-]+)*$/.test(value) && value.length <= 300

/** Staged Help authoring model. Live publication is wired separately. */
export const HelpPages: CollectionConfig = {
  slug: 'help-pages',
  labels: { singular: 'Help page', plural: 'Help pages' },
  access: {
    read: ({ req }): true | Where => isCmsEditor({ req }) ? true : { _status: { equals: 'published' } },
    create: isCmsAdmin,
    update: isCmsEditor,
    // Use unpublish until deletion/withdrawal is integrated with website releases.
    delete: () => false,
    readVersions: isCmsEditor,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'space', 'route', 'isGroup', 'updatedAt'],
    description: 'Publish your article here, then use Publish website to make saved changes live.',
  },
  versions: { drafts: true },
  endpoints: [{ path: '/publish-website', method: 'post', handler: publishLocalWebsite }],
  fields: [
    { name: 'publishWebsite', type: 'ui', admin: { position: 'sidebar', components: { Field: '@/components/PublishWebsiteButton#PublishWebsiteButton' } } },
    { name: 'route', label: 'Help address', type: 'text', required: true, unique: true, maxLength: 300,
      access: { create: adminField, update: adminField }, validate: (value: unknown) => validRoute(value) || 'Enter a valid Help, HRMS, or LMS path.' },
    { name: 'space', type: 'select', required: true, options: ['help', 'hrms', 'lms'], access: { create: adminField, update: adminField } },
    { name: 'title', type: 'text', required: true, maxLength: 200 },
    { name: 'isGroup', label: 'Navigation group', type: 'checkbox', defaultValue: false, access: { create: adminField, update: adminField } },
    { name: 'parentRoute', label: 'Navigation parent', type: 'text', maxLength: 300,
      access: { create: adminField, update: adminField }, validate: (value: unknown) => !value || validRoute(value) || 'Enter a valid parent path.' },
    { name: 'order', label: 'Navigation order', type: 'number', required: true, defaultValue: 0, min: 0, access: { create: adminField, update: adminField } },
    { name: 'description', type: 'textarea' },
    { name: 'seoTitle', label: 'Search title', type: 'text', maxLength: 300 },
    { name: 'seoDescription', label: 'Search description', type: 'textarea' },
    { name: 'sourcePublishedAt', type: 'date', access: { create: adminField, update: adminField }, admin: { hidden: true } },
    { name: 'markdown', label: 'Article', type: 'textarea', admin: { condition: data => !data.isGroup, description: 'Article content in Markdown. Upload a PNG, JPEG, WebP, or GIF in Media, copy its URL, and insert it as ![description](image URL). Publish the article, then use Publish website.' } },
    { name: 'redirect', label: 'Group destination', type: 'text', maxLength: 300,
      access: { create: adminField, update: adminField }, admin: { condition: data => Boolean(data.isGroup) },
      validate: (value: unknown) => !value || validRoute(value) || 'Enter a valid destination path.' },
    { name: 'sourceHtml', type: 'textarea', access: { create: adminField, update: adminField }, admin: { hidden: true } },
    { name: 'sourceMarkdownSHA256', type: 'text', access: { create: adminField, update: adminField }, admin: { hidden: true } },
    { name: 'sourceResponseSHA256', type: 'text', access: { create: adminField, update: adminField }, admin: { hidden: true } },
  ],
  hooks: {
    beforeOperation: [recordNativeDraftOperation],
    beforeValidate: [({ data, originalDoc }) => {
      const value = { ...originalDoc, ...data }
      const invalid = (path: string, message: string): never => { throw new ValidationError({ errors: [{ path, message }] }) }
      if (validRoute(value.route) && value.route !== `/${value.space}` && !value.route.startsWith(`/${value.space}/`)) invalid('route', 'The address must belong to its Help space.')
      if (value.parentRoute && (value.parentRoute === value.route || (value.parentRoute !== `/${value.space}` && !value.parentRoute.startsWith(`/${value.space}/`)))) invalid('parentRoute', 'Choose a different parent in the same Help space.')
      if (value.isGroup && !validRoute(value.redirect)) invalid('redirect', 'Choose a published article for this group.')
      if (!value.isGroup && (typeof value.markdown !== 'string' || !value.markdown.trim())) invalid('markdown', 'Add article content.')
      if (Boolean(value.sourceHtml) !== Boolean(value.sourceMarkdownSHA256)) invalid('sourceHtml', 'Imported HTML and its original content hash must be stored together.')
      for (const key of ['sourceMarkdownSHA256', 'sourceResponseSHA256'] as const) if (value[key] && !/^[a-f0-9]{64}$/.test(value[key])) invalid(key, 'Invalid import hash.')
      return data
    }],
    beforeChange: [async ({ data, originalDoc, req }) => {
      if (originalDoc?.id && !isNativeDraftRequest(req)) {
        const current: any = await req.payload.findByID({collection:'help-pages' as any,id:originalDoc.id,draft:false,depth:0,overrideAccess:true,req})
        rememberPublishedPath(req, originalDoc.id, current._status === 'published' ? current.route : null)
      }
      return data
    }],
    afterChange: [async ({ doc, previousDoc, req }) => {
      if (isNativeDraftRequest(req)) return doc
      const remembered = publishedPathBeforeChange(req, doc.id)
      const previousPath = remembered !== undefined ? remembered : previousDoc?._status === 'published' ? previousDoc.route : null
      const publishedPath = doc._status === 'published' ? doc.route : null
      if (!publishedPath && !previousPath) return doc
      const content = Object.fromEntries(['route','space','title','isGroup','parentRoute','order','description','seoTitle','seoDescription','markdown','redirect','sourceHtml','sourceMarkdownSHA256'].map(key => [key, doc[key] ?? null]))
      const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex')
      const revision = hash(content), operation = publishedPath ? 'publish' : 'unpublish'
      const eventKey = hash({collection:'help-pages',id:doc.id,updatedAt:doc.updatedAt,revision,operation,publishedPath,previousPath})
      const existing = await req.payload.find({collection:'website-page-publications' as any,where:{eventKey:{equals:eventKey}},limit:1,depth:0,overrideAccess:true,req})
      if (!existing.docs.length) await req.payload.create({collection:'website-page-publications' as any,data:{kind:'job',eventKey,state:'pending',resourceId:`help:${doc.id}`,operation,resourceRevision:revision,publishedPath,previousPublishedPath:previousPath,availableAt:new Date(Date.now()+2000).toISOString(),attempts:0},depth:0,overrideAccess:true,req})
      return doc
    }],
  },
}
