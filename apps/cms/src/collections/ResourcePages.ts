import { ValidationError, type Where, type CollectionConfig } from 'payload'
import { resourceContentError, resourcePathError, hasResourceBody } from '../lib/resource-content.ts'

export const ResourcePages: CollectionConfig = {
  slug: 'resource-pages',
  access: {
    read: ({ req }): true | Where => req.user ? true : { and: [{ _status: { equals: 'published' } }, { status: { equals: 'published' } }] },
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
    readVersions: ({ req }) => Boolean(req.user),
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'urlPath', 'pageType', 'status'],
    description:
      'SEO and copy for resources.smoothhiring.com. urlPath matches the path after /resources/ (empty for the hub).',
  },
  versions: {
    drafts: true,
  },
  hooks: {
    beforeChange: [({ data, originalDoc }) => {
      const status = data._status ?? originalDoc?._status ?? 'draft'
      const content = data.content === undefined ? originalDoc?.content : data.content
      const error = resourceContentError(content)
      if (error || (status === 'published' && !hasResourceBody(content))) {
        throw new ValidationError({ errors: [{ path: 'content', message: error || 'Add the full resource body before publishing.' }] })
      }
      return { ...data, status }
    }],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: {
        description: 'Internal label and default browser title when SEO title is empty.',
      },
    },
    {
      name: 'urlPath',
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
        description: 'Primary on-page heading (overrides auto-generated title when set).',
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
      validate: (value: unknown) => resourceContentError(value) || true,
      admin: {
        description:
          'Full resource body. Publishing requires content; the website must not replace missing CMS content with a built-in template.',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      defaultValue: 'draft',
      required: true,
      admin: { readOnly: true, description: 'Mirrors the native Payload draft/publish state.' },
    },
  ],
}
