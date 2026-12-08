import type { FieldHook } from 'payload'

/** Payload accepts null for an empty rich-text field; Lexical rejects a root with no children. */
export function normalizeLexicalState(value: any): any {
  if (!value || value.root?.type !== 'root' || !Array.isArray(value.root.children) || value.root.children.length !== 0) return value
  const rootKeys = new Set(['type', 'format', 'indent', 'version', 'children', 'direction', 'textFormat', 'textStyle'])
  if (Object.keys(value).every(key => key === 'root') && Object.keys(value.root).every(key => rootKeys.has(key))) return null
  // Keep any source metadata/anchor rather than discarding it with an empty value.
  return { ...value, root: { ...value.root, children: [{ type: 'paragraph', version: 1, children: [], direction: null, format: '', indent: 0, textFormat: 0, textStyle: '' }] } }
}

/** One boundary for imported legacy data, native reads, normal writes and draft writes. */
const normalizeField: FieldHook = ({ value }) => normalizeLexicalState(value)
export const lexicalStateHooks = () => ({
  afterRead: [normalizeField],
  beforeValidate: [normalizeField],
  beforeChange: [normalizeField],
})
