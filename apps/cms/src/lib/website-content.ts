import { createHash } from 'node:crypto'
import { resourceContentError } from './resource-content.ts'

const stateKey = 'shWebsite'
const safeTags = new Set('p div span section article aside header footer blockquote h1 h2 h3 h4 h5 h6 ul ol li a hr br strong em b i u s del mark code pre table thead tbody tfoot tr td th figure figcaption img picture source sup sub small abbr cite q kbd samp dl dt dd caption colgroup col details summary time'.split(' '))
const validId = (id: unknown): id is string => typeof id === 'string' && id.length > 0 && id.length <= 500 && !/[\u0000-\u0020<>"']/.test(id)
const nodes = (node: any, result: any[] = []): any[] => { if (!node || typeof node !== 'object') return result; result.push(node); if (Array.isArray(node.children)) node.children.forEach((child: any) => nodes(child, result)); return result }
export function websiteMetadataError(value: any): string | null {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(k => !['tag', 'id', 'anchor'].includes(k))) return 'Use supported section metadata.'
  if (value.tag !== undefined && !safeTags.has(value.tag)) return 'Use supported editorial content.'
  if (value.id !== undefined && !validId(value.id)) return 'Use a section link without spaces or control characters.'
  if (value.anchor !== undefined && typeof value.anchor !== 'boolean') return 'Use a valid section link.'
  return null
}
/** Lexical0.41 native NodeState persists unknown $ state on built-in nodes, unlike extra node attributes. */
export function prepareWebsiteContent(content: any): any {
  if (!content?.root) return content
  const copy = structuredClone(content)
  for (const node of nodes(copy.root)) {
    if (node.type === 'block' && node.fields?.blockType === 'articleImage' && node.version === 1 && !node.fields.data) node.version = 2
    const metadata = node.$?.[stateKey] ?? node.fields?.sourceNode ?? node.nativeContent ?? (node.type === 'block' && node.fields?.blockType === 'articleImage' ? { tag: 'img' } : undefined)
    if (!metadata) continue
    const error = websiteMetadataError(metadata); if (error) throw new Error(error)
    node.$ = { ...node.$, [stateKey]: structuredClone(metadata) }
    node.nativeContent = structuredClone(metadata)
    if (node.type === 'block' && node.fields?.blockType === 'articleImage') node.fields.sourceNode = structuredClone(metadata)
  }
  return copy
}
/** Existing IDs come from native persisted NodeState, never mutable heading text or array position. */
export function restoreWebsiteContent(content: any, original: any, scope = ''): any {
  if (!content?.root || !original?.root) return prepareWebsiteContent(content)
  const before = prepareWebsiteContent(original), copy = prepareWebsiteContent(content)
  const old = new Map<string, any>()
  for (const node of nodes(before.root)) if (node.nativeContent?.id) old.set(node.nativeContent.id, [...(old.get(node.nativeContent.id) || []), node.nativeContent])
  const seen = new Set<string>(), counts = new Map<string, number>()
  for (const [index, node] of nodes(copy.root).entries()) {
    let metadata = node.$?.[stateKey]
    if (metadata?.id) {
      if (!old.has(metadata.id)) throw new Error('Save a new heading without reusing a source section link.')
      const occurrence = counts.get(metadata.id) || 0, previous = old.get(metadata.id)
      if (occurrence >= previous.length) throw new Error('Paste the new heading as plain text so each section has its own link.')
      counts.set(metadata.id, occurrence + 1); seen.add(metadata.id)
      metadata = { ...previous[occurrence] }
    }
    if (node.type === 'heading') {
      if (!/^h[1-6]$/.test(node.tag)) throw new Error('Choose a supported heading style.')
      if (!metadata?.id) { const text = JSON.stringify(node.children || []); let id = 'cms-section-' + createHash('sha256').update(scope + ':' + index + ':' + text).digest('hex').slice(0, 16); while (old.has(id) || seen.has(id)) id += '-next'; metadata = { ...metadata, id }; seen.add(id) }
      metadata = { ...metadata, tag: node.tag }
    }
    if (metadata) { node.$ = { ...node.$, [stateKey]: structuredClone(metadata) }; node.nativeContent = structuredClone(metadata); if (node.type === 'block' && node.fields?.blockType === 'articleImage') node.fields.sourceNode = structuredClone(metadata) }
  }
  for (const [id, previous] of old.entries()) if ((counts.get(id) || 0) < previous.length) throw new Error('Keep this linked section heading to preserve existing links.')
  return copy
}

export function websiteContentError(value: unknown): string | null {
  const error = resourceContentError(value)
  if (error || value == null) return error
  const visit = (node: any): string | null => {
    if (!node || typeof node !== 'object') return null
    if (Array.isArray(node)) { for (const child of node) { const problem = visit(child); if (problem) return problem }; return null }
    if (node.type === 'heading' && !/^h[1-6]$/.test(node.tag)) return 'Choose a supported heading style.'
    const metadata = node.$?.[stateKey] ?? node.fields?.sourceNode ?? node.nativeContent
    if (metadata) { const problem = websiteMetadataError(metadata); if (problem) return problem }
    for (const [key, child] of Object.entries(node)) {
      if (/^on(?:click|error|load|mouseover|focus|blur|submit)$/i.test(key)) return 'Executable event handlers are not supported.'
      const problem = visit(child); if (problem) return problem
    }
    return null
  }
  return visit(value)
}
