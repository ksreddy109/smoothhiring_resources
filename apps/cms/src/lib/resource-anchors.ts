/** Native editor strips unknown paragraph properties. Retain original source anchor identity on save. */
export function restoreResourceAnchors(content: any, original: any): any {
  if (!content?.root || !original?.root) return content
  const copy = structuredClone(content)
  const flatten = (node: any, result: any[] = []): any[] => {
    if (!node || typeof node !== 'object') return result
    result.push(node)
    if (Array.isArray(node.children)) node.children.forEach((child: any) => flatten(child, result))
    return result
  }
  const text = (node: any): string => typeof node?.text === 'string' ? node.text : (node?.children || []).map(text).join(' ')
  const entries = (root: any) => {
    const all = flatten(root)
    return all.map((node, index) => ({ node, next: all.slice(index + 1).find(n => n.type !== 'text' && text(n).trim()) }))
  }
  const old = entries(original.root).filter(({ node }) => node.nativeContent?.anchor && /^[A-Za-z0-9_.:-]{1,200}$/.test(node.nativeContent.id))
  if (!old.length) return copy
  const candidates = entries(copy.root).filter(({ node }) => node.type === 'paragraph' && !node.children?.length)
  const used = new Set<any>()
  const signature = (node: any) => node ? `${node.type}:${text(node).replace(/\s+/g, ' ').trim().slice(0, 300)}` : 'END'
  for (let i = 0; i < old.length; i++) {
    const prior = old[i]
    let target = candidates.find(candidate => !used.has(candidate.node) && signature(candidate.next) === signature(prior.next))
    // Renaming text while retaining the same marker sequence must remain editable.
    if (!target && old.length === candidates.length && !used.has(candidates[i]?.node)) target = candidates[i]
    if (!target) throw new Error('Preserve the section anchor when moving or deleting this resource section.')
    if (target.node.nativeContent?.id && target.node.nativeContent.id !== prior.node.nativeContent.id) throw new Error('Section anchors must retain their original identity.')
    target.node.nativeContent = structuredClone(prior.node.nativeContent)
    used.add(target.node)
  }
  return copy
}
