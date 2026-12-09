import { lexicalStateHooks } from '../lib/lexical-state.ts'
import { adminField, isCmsAdmin, isCmsEditor } from '../lib/cms-access.ts'
import { queueResourcePublication, queueResourceWithdrawal } from '../lib/publication-hooks.ts'
import { ValidationError, type Where, type CollectionConfig } from 'payload'
import { restoreResourceAnchors } from '../lib/resource-anchors.ts'
import { resourceLetterError } from '../lib/resource-letters.ts'
import { resourceContentError, resourcePathError, resourcePreviewURL, hasResourceBody } from '../lib/resource-content.ts'

export const ResourcePages: CollectionConfig = {
  slug: 'resource-pages',
  access: {
    read: ({ req }): true | Where => isCmsEditor({ req }) ? true : { and: [{ _status: { equals: 'published' } }, { status: { equals: 'published' } }] },
    create: isCmsEditor,
    update: isCmsEditor,
    delete: isCmsAdmin,
    readVersions: isCmsEditor,
  },
  admin: {
    preview: (doc, { req }) => doc.id == null || doc.sourceOnly ? null : resourcePreviewURL(doc.urlPath, req.payload.config.serverURL),
    useAsTitle: 'title',
    defaultColumns: ['title', 'urlPath', 'pageType', 'status'],
    description:
      'Edit resource copy and content. Publish changes to queue an update to the website.',
  },
  versions: {
    drafts: true,
  },
  hooks: {
    afterChange: [queueResourcePublication],
    afterDelete: [queueResourceWithdrawal],
    beforeChange: [({ data, originalDoc }) => {
      const status = data._status ?? originalDoc?._status ?? 'draft'
      let content = data.content === undefined ? originalDoc?.content : data.content
      try { content = restoreResourceAnchors(content, originalDoc?.content) } catch (error) { throw new ValidationError({ errors: [{ path: 'content', message: (error as Error).message }] }) }
      const error = resourceContentError(content)
      const letterError = resourceLetterError(data.resourceDetails === undefined ? originalDoc?.resourceDetails : data.resourceDetails)
      if (letterError) throw new ValidationError({ errors: [{ path: 'resourceDetails', message: letterError }] })
      if ((data.sourceOnly ?? originalDoc?.sourceOnly) && status === 'published') throw new ValidationError({ errors: [{ path: 'sourceOnly', message: 'Source-only records cannot be published without an approved public route.' }] })
      if (error || (status === 'published' && !hasResourceBody(content))) {
        throw new ValidationError({ errors: [{ path: 'content', message: error || 'Add the full resource body before publishing.' }] })
      }
      return { ...data, ...(data.content === undefined ? {} : { content }), status }
    }],
  },
  fields: [
    { name: 'sourceOnly', access: { create: adminField, update: adminField }, type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'Retain unrouted source content privately; publication is blocked.' } },
    { name: 'templateConfig', access: { create: adminField, update: adminField }, type: 'json', admin: { hidden: true, readOnly: true, description: 'Unused early contract field. Canonical config is resourceDetails.templateConfig.' } },
    { name: 'sourceImport', type: 'json', access: { read: adminField, create: adminField, update: adminField }, admin: { hidden: true, readOnly: true, description: 'Preserved source evidence and variant dispositions; not public page copy.' } },
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: {
        description: 'Resource title and default browser title when SEO title is empty.',
      },
    },
    {
      name: 'urlPath',
      access: { update: adminField },
      type: 'text',
      defaultValue: '',
      unique: true,
      validate: (value: unknown) => resourcePathError(value) || true,
      admin: {
        description:
          'Path after /resources/ with no leading slash. Examples: "" (hub), "ai-job-description", "job-description-templates/accountant".',
      },
    },
    {
      name: 'pageType',
      type: 'select',
      required: true,
      defaultValue: 'hub',
      options: [
        { label: 'Resources hub', value: 'hub' },
        { label: 'Generator tool', value: 'generator' },
        { label: 'Template category', value: 'template-category' },
        { label: 'Template detail', value: 'template-detail' },
        { label: 'Programmatic SEO', value: 'programmatic' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: 'Short summary for listings and default meta description.',
      },
    },
    {
      name: 'h1',
      type: 'text',
      admin: {
        description: 'Heading for supported resource pages. Letter templates use the resource Title as their heading.',
      },
    },
    {
      name: 'subheadline',
      type: 'textarea',
      admin: {
        description: 'Optional hero subheading below the H1.',
      },
    },
    {
      name: 'content',
      type: 'richText',
      hooks: lexicalStateHooks(),
      validate: (value: unknown) => resourceContentError(value) || true,
      admin: {
        description:
          'Full resource body. Publishing requires content; the website must not replace missing CMS content with a built-in template.',
      },
    },
    { type: 'collapsible', label: 'Advanced resource settings', admin: { initCollapsed: true }, fields: [{ name: 'resourceDetails', type: 'json', admin: { description: 'Categories, related links and document configuration. Preserve existing field names when editing.' } }] },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      defaultValue: 'draft',
      required: true,
      admin: { position: 'sidebar', readOnly: true, description: 'Mirrors the native Payload draft/publish state.' },
    },
  ],
}
