/** Capture the actual native write mode for REST and Local API calls alike. */
const writeModes = new WeakMap<object, boolean>()
export function recordNativeDraftOperation({ args, operation, req }: { args?: any; operation: string; req: any }) {
  if (args && (operation === 'create' || operation === 'update')) writeModes.set(req, args.draft === true && args.data?._status !== 'published')
  return args
}
export function isNativeDraftRequest(req: any): boolean {
  if (writeModes.has(req)) return writeModes.get(req) === true
  return req.query?.draft === true || req.query?.draft === 'true'
}

const publishedPaths = new WeakMap<object, Map<string, string | null>>()
export function rememberPublishedPath(req: object, id: string | number, path: string | null) {
  let records = publishedPaths.get(req)
  if (!records) { records = new Map(); publishedPaths.set(req, records) }
  records.set(String(id), path)
}
export function publishedPathBeforeChange(req: object, id: string | number): string | null | undefined {
  return publishedPaths.get(req)?.get(String(id))
}
