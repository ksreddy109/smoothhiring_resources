import type { PayloadRequest } from 'payload'

const relationshipNames = new Set(['image', 'mobileImage', 'imageUpload', 'socialImage'])
const selectedId = (v: any) => typeof v === 'number' || typeof v === 'string' && /^\d+$/.test(v) ? String(v) : v && typeof v === 'object' && v.id !== undefined ? String(v.id) : null
export async function normalizeWebsiteMedia(doc: any, req: PayloadRequest) {
  const bindings = new Map<string, any>(), cache = new Map<string, any>()
  const resolve = async (value: any) => {
    const id = selectedId(value); if (!id) return value
    if (cache.has(id)) return cache.get(id)
    const media: any = await req.payload.findByID({ collection: 'media', id, depth: 0, overrideAccess: false, req })
    if (!media.filename || !media.mimeType?.startsWith('image/')) throw new Error('Choose an available image from Media.')
    const configured = process.env.CMS_MEDIA_PUBLIC_ORIGIN
    if (!configured) throw new Error('CMS_MEDIA_PUBLIC_ORIGIN is required for published media.')
    const origin = new URL(configured)
    if (origin.protocol !== 'https:' || origin.username || origin.password || origin.pathname !== '/') throw new Error('Use an HTTPS CMS media origin.')
    const url = new URL('/api/media/file/' + encodeURIComponent(media.filename), origin).toString()
    const bound = { ...media, url }; cache.set(id, bound)
    bindings.set(id, { mediaId: id, filename: media.filename, updatedAt: media.updatedAt, mimeType: media.mimeType, width: media.width ?? null, height: media.height ?? null, filesize: media.filesize ?? null, alt: media.alt ?? null })
    return bound
  }
  const walk = async (value: any): Promise<any> => {
    if (Array.isArray(value)) return await Promise.all(value.map(walk))
    if (!value || typeof value !== 'object') return value
    const out: any = {}
    for (const [key, child] of Object.entries(value)) out[key] = relationshipNames.has(key) && selectedId(child) ? await resolve(child) : value.type === 'upload' && value.relationTo === 'media' && key === 'value' ? await resolve(child) : await walk(child)
    if (out.image?.url) {
      if ('src' in out) { out.src = out.image.url; if ('mobileSrc' in out) out.mobileSrc = out.image.url; delete out.srcset; delete out.sources }
      if ('url' in out || 'key' in out) { out.url = out.image.url; out.mobileUrl = out.mobileImage?.url || out.image.url }
    }
    if (out.mobileImage?.url) out.mobileUrl = out.mobileImage.url
    return out
  }
  const result = { ...doc }
  for (const key of ['hero', 'contentSections', 'article', 'meta']) if (doc[key]) result[key] = await walk(doc[key])
  if (result.meta?.socialImage?.url) result.meta.socialImageUrl = result.meta.socialImage.url
  if (result.meta?.twitter?.imageUpload?.url) result.meta.twitter.image = result.meta.twitter.imageUpload.url
  return { doc: result, bindings: [...bindings.values()].sort((a, b) => a.mediaId.localeCompare(b.mediaId)) }
}
export function canonicalWebsiteValue(value: any, keepId = false): any {
  if (Array.isArray(value)) return value.map(item => canonicalWebsiteValue(item, false))
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.keys(value).filter(k => k !== 'id' || keepId).sort().map(key => {
    const child = value[key]
    return [key, relationshipNames.has(key) && selectedId(child) ? selectedId(child) : value.type === 'upload' && value.relationTo === 'media' && key === 'value' && selectedId(child) ? selectedId(child) : canonicalWebsiteValue(child, ['nativeContent', 'shWebsite', 'sourceNode'].includes(key))]
  }))
}
