import { createHash } from 'node:crypto'
import type { PayloadRequest } from 'payload'
import { canonicalWebsiteValue, normalizeWebsiteMedia } from './website-media.ts'
export const homeMetaKeys = ['title', 'description', 'socialTitle', 'socialDescription', 'socialImageUrl', 'socialImageAlt']
const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(canonicalWebsiteValue(value))).digest('hex')
export const isHomePage = (doc: any) => (doc.pageFamily ?? 'home') === 'home'
export const projectHomeMeta = (doc: any) => ({ ...doc, meta: Object.fromEntries(homeMetaKeys.map(key => [key, doc.meta?.[key]])) })
export function legacyHomeRevision(doc: any) { const data = projectHomeMeta(doc); return hash(Object.fromEntries(['contractVersion', 'slug', 'path', 'hero', 'logosHeading', 'sections', 'tour', 'meta'].map(key => [key, data[key]]))) }
export async function websitePageRevision(doc: any, req: PayloadRequest) {
  if (isHomePage(doc)) return legacyHomeRevision(doc)
  const bound = await normalizeWebsiteMedia(doc, req)
  return hash({ ...Object.fromEntries(['contractVersion', 'slug', 'path', 'title', 'pageFamily', 'templateKey', 'templatePath', 'hero', 'contentSections', 'article', 'meta'].map(key => [key, bound.doc[key]])), mediaBindings: bound.bindings })
}
export async function publicWebsitePage(doc: any, req: PayloadRequest) {
  if (isHomePage(doc)) { const data = projectHomeMeta(doc); return { ...data, contentRevision: legacyHomeRevision(data) } }
  const bound = await normalizeWebsiteMedia(doc, req)
  return { ...bound.doc, contentRevision: hash({ ...Object.fromEntries(['contractVersion', 'slug', 'path', 'title', 'pageFamily', 'templateKey', 'templatePath', 'hero', 'contentSections', 'article', 'meta'].map(key => [key, bound.doc[key]])), mediaBindings: bound.bindings }) }
}
