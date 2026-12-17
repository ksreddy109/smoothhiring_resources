import { execFile } from 'node:child_process'
import { constants, closeSync, fstatSync, openSync, readFileSync, realpathSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { PayloadRequest } from 'payload'
import { isCmsEditor } from './cms-access.ts'

type Runner = (node: string, args: string[], options: { cwd: string; env: NodeJS.ProcessEnv }, callback: (error: Error | null, stdout: string) => void) => unknown
let running = false

/** Explicit local-editor action; the CMS process never receives AWS credentials. */
export async function publishLocalWebsite(req: PayloadRequest, options: { configFile?: string; run?: Runner } = {}): Promise<Response> {
  let origin: URL
  try { origin = new URL(process.env.NEXT_PUBLIC_SERVER_URL || '') } catch { return Response.json({ error: 'Website publishing is unavailable.' }, { status: 503 }) }
  if (process.env.WEBSITE_LOCAL_PUBLISH_ENABLED !== '1' || origin.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(origin.hostname) || process.env.CMS_MEDIA_WRITE_ENABLED !== '1') return Response.json({ error: 'Website publishing is unavailable.' }, { status: 503 })
  if (!isCmsEditor({ req }) || req.headers.get('origin') !== origin.origin) return Response.json({ error: 'Not authorized.' }, { status: 403 })
  if (running) return Response.json({ error: 'A website publication is already being prepared.' }, { status: 409 })
  let config: { websiteRoot: string; nodePath: string; nodeBinary: string }
  try {
    const file = options.configFile || path.join(os.homedir(), '.config/smoothhiring/local-website/publish-bridge.json')
    const fd = openSync(file, constants.O_RDONLY | constants.O_NOFOLLOW)
    try { const s = fstatSync(fd); if (!s.isFile() || s.uid !== process.getuid?.() || (s.mode & 0o077) !== 0 || s.nlink !== 1 || s.size < 1 || s.size > 10000) throw Error(); config = JSON.parse(readFileSync(fd, 'utf8')) } finally { closeSync(fd) }
    if (!config || Object.keys(config).sort().join(',') !== 'nodeBinary,nodePath,websiteRoot' || ![config.websiteRoot, config.nodePath, config.nodeBinary].every(v => typeof v === 'string' && path.isAbsolute(v))) throw Error()
    config.websiteRoot = realpathSync(config.websiteRoot); config.nodePath = realpathSync(config.nodePath); config.nodeBinary = realpathSync(config.nodeBinary)
    realpathSync(path.join(config.websiteRoot, 'tools/production-website/publish-local-cms.mjs'))
  } catch { return Response.json({ error: 'Website publisher is not configured on this computer.' }, { status: 503 }) }
  running = true
  try {
    const run: Runner = options.run || ((node, args, opts, callback) => execFile(node, args, { ...opts, encoding: 'utf8', maxBuffer: 1_000_000 }, callback))
    const result = await new Promise<{ status: string; executionId: string }>((resolve, reject) => {
      const env: NodeJS.ProcessEnv = { NODE_ENV: 'production', HOME: os.homedir(), PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin', NODE_PATH: config.nodePath, LANG: process.env.LANG || 'en_US.UTF-8' }
      run(config.nodeBinary, [path.join(config.websiteRoot, 'tools/production-website/publish-local-cms.mjs')], { cwd: config.websiteRoot, env }, (error, stdout) => {
        if (error) return reject(error)
        try { const value = JSON.parse(stdout.trim()); if (!['started', 'already-running'].includes(value.status) || !/^[a-f0-9-]{36}$/i.test(value.executionId || '')) throw Error(); resolve(value) } catch (error) { reject(error) }
      })
    })
    return Response.json(result)
  } catch { return Response.json({ error: 'Website publication could not be confirmed. Check the publication status before trying again.' }, { status: 409 }) }
  finally { running = false }
}
