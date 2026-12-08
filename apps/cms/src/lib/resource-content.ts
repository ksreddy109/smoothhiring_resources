/** Validate serialized editorial content without converting or dropping source text. */
export function resourceContentError(value: unknown): string | null {
  if (value == null) return null
  if (typeof value !== 'object' || !('root' in value)) return 'Use serialized rich text with a root node.'
  const root = (value as { root?: { type?: string; children?: unknown[] } }).root
  if (!root || root.type !== 'root' || !Array.isArray(root.children)) return 'Use a valid rich-text root.'
  let serialized: string
  try { serialized = JSON.stringify(value) } catch { return 'Content must be a supported JSON document.' }
  if (serialized.length > 2_000_000) return 'Content exceeds the supported document size.'
  let nodes = 0
  const visit = (node: unknown, depth: number): string | null => {
    if (depth > 32 || ++nodes > 30_000) return 'Content is too deeply nested or contains too many nodes.'
    if (!node || typeof node !== 'object') return null
    if (Array.isArray(node)) {
      for (const child of node) { const error = visit(child, depth + 1); if (error) return error }
      return null
    }
    const record = node as Record<string, unknown>
    if (typeof record.type === 'string' && ['html', 'script', 'iframe'].includes(record.type.toLowerCase())) return 'Raw executable HTML nodes are not supported.'
    for (const [key, child] of Object.entries(record)) {
      if (['url', 'href', 'src'].includes(key) && typeof child === 'string' && child.trim()) {
        const url = child.trim()
        if (!(/^(https?:|mailto:|tel:)/i.test(url) || (url.startsWith('/') && !url.startsWith('//')) || url.startsWith('#'))) return 'Use a supported link or asset URL.'
        if (/[\u0000-\u0020]/.test(url)) return 'Link URLs cannot contain control characters or spaces.'
      }
      const error = visit(child, depth + 1); if (error) return error
    }
    return null
  }
  return visit(value, 0)
}

export function hasResourceBody(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  if (typeof record.text === 'string' && record.text.trim()) return true
  if (record.type === 'upload' && record.value) return true
  return Object.values(record).some(v => Array.isArray(v) ? v.some(hasResourceBody) : hasResourceBody(v))
}

export function resourcePathError(value: unknown): string | null {
  if (typeof value !== 'string') return 'Enter a resource path; use an empty path for the hub.'
  if (value === '') return null
  if (value.length > 300 || value !== value.trim() || value.startsWith('/') || value.endsWith('/') || /[\\?#\u0000-\u0020]/.test(value)) return 'Use a relative resource path without leading or trailing slashes.'
  try {
    if (value.split('/').some(segment => { const decoded = decodeURIComponent(segment); return !decoded || decoded === '.' || decoded === '..' || /[\\/?#\u0000-\u0020]/.test(decoded) })) return 'Resource paths cannot contain empty, encoded separator or dot segments.'
  } catch { return 'Resource paths must use valid URL encoding.' }
  return null
}

/** Same-origin authenticated preview; the query is the relative native urlPath. */
export function resourcePreviewURL(value: unknown, serverURL: unknown): string | null {
  if (typeof value !== 'string' || resourcePathError(value) || typeof serverURL !== 'string') return null
  try {
    const url = new URL(serverURL)
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null
    url.pathname = '/cms-preview/resource'
    url.search = new URLSearchParams({ path: value }).toString()
    return url.href
  } catch { return null }
}
