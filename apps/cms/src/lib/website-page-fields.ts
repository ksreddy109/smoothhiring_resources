import { lexicalStateHooks } from './lexical-state.ts'
import type { Block, Field, TextField, UploadField, ArrayField, GroupField, RichTextField } from 'payload'
import { BlocksFeature, EXPERIMENTAL_TableFeature, LinkFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { isCmsAdmin, isCmsEditor } from './cms-access.ts'
import { websiteContentError, websiteMetadataError } from './website-content.ts'

export const templateCloneRequests = new WeakSet<object>()
export const preparedPageField = ({ req }: { req: any }) => isCmsAdmin({ req }) || templateCloneRequests.has(req)
const editorField = ({ req }: { req: any }) => isCmsEditor({ req })
export const contentLinkError = (value: unknown) => {
  if (value === undefined || value === null || value === '') return true
  if (typeof value !== 'string' || value.length > 3000 || /[\u0000-\u0020\\]/.test(value)) return 'Enter a valid website, email or telephone link.'
  if (value.startsWith('/') && !value.startsWith('//') || /^#[^\s\u0000-\u0020<>"']+$/.test(value)) return true
  try { const u = new URL(value); return ['https:', 'http:', 'mailto:', 'tel:'].includes(u.protocol) && !u.username && !u.password || 'Use a website, email or telephone link.' } catch { return 'Enter a valid link.' }
}
const imageLink = (value: unknown) => !value || typeof value === 'string' && !/^(?:mailto:|tel:|#)/i.test(value) && contentLinkError(value) === true || 'Choose an image or use an existing image address.'
const srcsetError = (value: unknown) => !value || typeof value === 'string' && value.length <= 12000 && value.split(',').every(v => { const [url, size, extra] = v.trim().split(/\s+/); return !extra && imageLink(url) === true && (!size || /^\d+(?:\.\d+)?[wx]$/.test(size)) }) || 'Use valid responsive image addresses.'
const text = (name: string, label?: string, maxLength = 1000): TextField => ({ name, label, type: 'text', maxLength })
// Update access stays enabled for native draft serialization. Collection hooks enforce identity.
const fixed = (name: string, label?: string): TextField => ({ name, label, type: 'text', required: name === 'key', access: { create: preparedPageField, update: editorField }, admin: { readOnly: true, hidden: true } })
const image = (name: string, label: string): UploadField => ({ name, label, type: 'upload', relationTo: 'media', filterOptions: { mimeType: { contains: 'image/' } } })
const imageFields = (): Field[] => [image('image', 'Choose image'), image('mobileImage', 'Mobile image'), text('alt', 'Image description', 2000), { ...text('url', 'Original image address', 3000), validate: imageLink, admin: { hidden: true } }, { ...text('mobileUrl', 'Original mobile image address', 3000), validate: imageLink, admin: { hidden: true } }, fixed('assetKey')]
const media = (name: string, dbName: string, label = 'Images'): ArrayField => ({ name, label, dbName, type: 'array', maxRows: 30, admin: { isSortable: false }, fields: [fixed('key'), ...imageFields()] })
const links = (name: string, label = 'Links'): ArrayField => ({ name, label, type: 'array', maxRows: 30, fields: [{ ...text('label', 'Label', 500), required: true }, { ...text('href', 'Destination', 3000), required: true, validate: contentLinkError }] })
const paragraphs = (name: string, label?: string): ArrayField => ({ name, label, type: 'array', maxRows: 40, fields: [{ name: 'text', label: 'Paragraph', type: 'textarea', required: true, maxLength: 15000 }, links('inlineLinks', 'Links within the paragraph')] })
export const articleImageBlock: Block = {
  slug: 'articleImage', dbName: 'aimg', interfaceName: 'ArticleImage', labels: { singular: 'Article image', plural: 'Article images' },
  fields: [{ name: 'sourceNode', type: 'json', admin: { hidden: true, readOnly: true }, validate: (v: unknown) => v == null || websiteMetadataError(v) || true }, image('image', 'Choose image'), text('alt', 'Image description', 2000), { ...text('src', 'Original image address', 3000), validate: imageLink, admin: { hidden: true } },
    { name: 'width', type: 'number', admin: { hidden: true } }, { name: 'height', type: 'number', admin: { hidden: true } },
    { name: 'loading', type: 'select', options: ['lazy', 'eager'], admin: { hidden: true } }, { name: 'decoding', type: 'select', options: ['async', 'sync', 'auto'], admin: { hidden: true } },
    { ...text('srcset', 'Original responsive addresses', 12000), validate: srcsetError, admin: { hidden: true } }, { ...text('sizes', undefined, 3000), admin: { hidden: true } },
    { name: 'sources', dbName: 'srcs', type: 'array', maxRows: 20, admin: { hidden: true }, fields: [text('media', undefined, 1000), { ...text('srcset', undefined, 12000), validate: srcsetError }] },
  ],
}
const rich = (name: string, label?: string): RichTextField => ({ name, label, type: 'richText', hooks: lexicalStateHooks(), validate: (v: unknown) => websiteContentError(v) || true, editor: lexicalEditor({ features: ({ defaultFeatures }) => [...defaultFeatures.filter(feature => feature.key !== 'link'), LinkFeature({ enabledCollections: [] }), EXPERIMENTAL_TableFeature(), BlocksFeature({ blocks: [articleImageBlock] })] }) })
const notBlog = (field: Field): Field => ({ ...field, admin: { ...field.admin, condition: (data: any) => data.templateKey !== 'blog-archive.v1' } } as Field)
const cover = (name: string, label: string): GroupField => ({ name, label, type: 'group', fields: [image('image', 'Choose image'), text('alt', 'Image description', 2000), { ...text('src', 'Original image address', 3000), validate: imageLink, admin: { hidden: true } }, { ...text('mobileSrc', 'Original mobile image address', 3000), validate: imageLink, admin: { hidden: true } }, { name: 'width', type: 'number', admin: { hidden: true } }, { name: 'height', type: 'number', admin: { hidden: true } }, fixed('sha256')] })
export const websiteExtraMetaFields: Field[] = [
  { ...text('canonical', 'Canonical address', 3000), validate: imageLink },
  { name: 'robots', label: 'Search visibility', type: 'group', fields: [{ name: 'noindex', label: 'Exclude from search results', type: 'checkbox' }, { name: 'nofollow', label: 'Do not follow links', type: 'checkbox' }] },
  image('socialImage', 'Social sharing image'), { name: 'twitter', label: 'Twitter sharing', type: 'group', fields: [text('title', 'Title', 1000), { name: 'description', type: 'textarea', maxLength: 3000 }, { ...text('image', 'Original image address', 3000), validate: imageLink }, image('imageUpload', 'Choose image')] },
  text('focusKeyword', 'Focus keyword', 1000), text('breadcrumbTitle', 'Breadcrumb title', 1000),
]
export const websitePageFields: Field[] = [
  { name: 'pageFamily', label: 'Page type', type: 'select', required: true, defaultValue: 'home', options: ['home', 'product', 'feature', 'solution', 'company', 'pricing', 'article', 'case-study', 'landing', 'policy', 'campaign'], access: { create: preparedPageField, update: ({ req }) => isCmsAdmin({ req }) }, admin: { readOnly: true } },
  { name: 'templateKey', type: 'text', defaultValue: 'home', maxLength: 200, access: { create: preparedPageField, update: ({ req }) => isCmsAdmin({ req }) }, admin: { hidden: true, readOnly: true } },
  { ...fixed('templatePath', 'Original template address'), required: false },
  { name: 'allowTemplateClone', type: 'checkbox', defaultValue: false, access: { create: preparedPageField, update: ({ req }) => isCmsAdmin({ req }) }, admin: { hidden: true } },
  { name: 'templateSource', label: 'Start with an existing page', type: 'relationship', relationTo: 'website-pages', access: { update: ({ req }) => isCmsAdmin({ req }) }, filterOptions: { and: [{ _status: { equals: 'published' } }, { allowTemplateClone: { equals: true } }, { pageFamily: { not_in: ['home', 'pricing'] } }] }, admin: { condition: (_data: any, _sibling: any, { operation }: any) => operation === 'create', description: 'Choose a template, then enter the new page name and address. New pages start as drafts.' } },
  { name: 'contentSections', dbName: 'wp_sec', label: 'Page sections', type: 'array', maxRows: 100, admin: { isSortable: false, condition: (data: any) => !!data.pageFamily && !['home', 'article'].includes(data.pageFamily) }, fields: [
    fixed('key', 'Section identity'), text('title', 'Heading', 1000), notBlog(text('eyebrow', 'Introductory label', 500)), paragraphs('intro', 'Introduction'), notBlog(rich('body', 'Content')),
    notBlog({ name: 'items', dbName: 'wp_cards', label: 'Cards and steps', type: 'array', maxRows: 50, admin: { isSortable: false }, fields: [fixed('key'), text('title', 'Heading', 1000), rich('body', 'Content'), links('links', 'Buttons and links'), media('media', 'wp_card_art')] }),
    notBlog(links('links', 'Buttons and links')), notBlog(media('media', 'wp_art')), notBlog({ name: 'questions', dbName: 'wp_faq', label: 'Questions', type: 'array', maxRows: 60, admin: { isSortable: false }, fields: [fixed('key'), { ...text('question', 'Question', 2000), required: true }, rich('answer', 'Answer')] }),
  ] },
  { name: 'article', label: 'Article', type: 'group', admin: { condition: (data: any) => data.pageFamily === 'article' }, fields: [
    rich('content', 'Article content'), { name: 'excerpt', type: 'textarea', maxLength: 15000 },
    { name: 'author', type: 'group', fields: [text('displayName', 'Name', 1000), text('slug', 'Author slug', 300), { name: 'bio', label: 'Biography', type: 'textarea', maxLength: 15000 }, { ...text('avatarUrl', 'Avatar address', 3000), validate: imageLink }, { ...text('websiteUrl', 'Website', 3000), validate: contentLinkError }] },
    { name: 'publishedAt', label: 'Publication date', type: 'date' }, { name: 'updatedAt', label: 'Article updated date', type: 'date' }, fixed('sourceDocumentId'),
    { name: 'terms', label: 'Categories and tags', type: 'array', maxRows: 150, fields: [text('taxonomy', 'Type', 200), text('slug', 'Slug', 500), text('name', 'Name', 1000), { name: 'description', type: 'textarea', maxLength: 10000 }] },
    { name: 'cover', label: 'Article images', type: 'group', fields: [cover('lead', 'Lead image'), cover('list', 'Listing image'), cover('featured', 'Featured image'), cover('related', 'Related image'), {...cover('openGraph', 'Social image'),admin:{hidden:true}}, {...cover('twitter', 'Twitter image'),admin:{hidden:true}}] },
    { name: 'retainedFigures', dbName: 'wp_figures', label: 'Figures', type: 'array', maxRows: 100, fields: [{ ...text('src', 'Original image address', 3000), validate: imageLink }, image('image', 'Choose image'), text('alt', 'Image description', 2000), { name: 'width', type: 'number' }, { name: 'height', type: 'number' }, fixed('sourceUsageId'), { name: 'reason', type: 'textarea', admin: { hidden: true } }, fixed('sha256'), { ...text('originalSrc', undefined, 3000), admin: { hidden: true } }] },
  ] },
]
