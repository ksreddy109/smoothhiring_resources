import { resourceContentError } from './resource-content.ts'

/** Validate Website's pure-data letter contract; never evaluate CMS code. */
export function resourceLetterError(details: unknown): string | null {
  if (!details || typeof details !== 'object') return null
  const data = details as Record<string, any>
  const config = data.templateConfig
  if (config == null) return null
  if (config.version !== 'letter-template.v1' || !Array.isArray(config.fields) || !Array.isArray(config.variants) || config.fields.length > 30 || !config.variants.length || config.variants.length > 6 || JSON.stringify(config).length > 500000) return 'Use a supported letter configuration.'
  const keys = new Set<string>(), ids = new Set<string>()
  for (const field of config.fields) {
    if (!field || !/^[a-zA-Z][a-zA-Z0-9]{0,49}$/.test(field.key) || keys.has(field.key) || typeof field.label !== 'string' || field.label.length > 100 || typeof field.defaultValue !== 'string' || field.defaultValue.length > 5000) return 'Use unique, bounded letter fields.'
    keys.add(field.key)
  }
  for (const variant of config.variants) {
    if (!variant || !/^[a-z0-9-]{1,50}$/.test(variant.id) || ids.has(variant.id) || typeof variant.label !== 'string' || variant.label.length > 100) return 'Use unique letter preview variants.'
    ids.add(variant.id)
    const content = variant.content ?? (variant.id === config.initialVariant ? data.templateContent : null)
    if (!content || resourceContentError(content)) return 'Use supported rich text for each letter preview.'
    for (const match of JSON.stringify(content).matchAll(/\{\{([a-zA-Z][a-zA-Z0-9]*)\}\}/g)) if (!keys.has(match[1])) return 'Every letter placeholder needs a configured field.'
  }
  return ids.has(config.initialVariant) ? null : 'Choose an existing initial letter variant.'
}
