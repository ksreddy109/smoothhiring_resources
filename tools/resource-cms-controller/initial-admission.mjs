#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
const { values } = parseArgs({ options: { baseline: { type: 'string' }, navigation: { type: 'string' }, descriptor: { type: 'string' }, credentials: { type: 'string' }, apply: { type: 'boolean', default: false }, report: { type: 'string' } } })
for (const key of ['baseline', 'descriptor', 'credentials', 'report']) if (!values[key]) throw Error('Required private input: ' + key)
const descriptor = JSON.parse(fs.readFileSync(values.descriptor)), bytes = fs.readFileSync(values.baseline), baseline = JSON.parse(bytes)
if (descriptor.target !== 'https://resources-cms-staging.smoothhiring.com' || descriptor.snapshotSHA256 !== createHash('sha256').update(bytes).digest('hex') || !/^[a-f0-9]{64}$/.test(descriptor.baselineImportRevision || '')) throw Error('Pinned approved staging baseline required')
const navigationBytes = values.navigation ? fs.readFileSync(values.navigation) : null, navigation = navigationBytes ? JSON.parse(navigationBytes) : null
if (values.apply && (!navigationBytes || descriptor.navigationSnapshotSHA256 !== createHash('sha256').update(navigationBytes).digest('hex'))) throw Error('Pinned approved navigation baseline required')
if (values.apply && (descriptor.admissionApproved !== true || process.env.CMS_INITIAL_ADMISSION_ENABLE !== '1')) throw Error('Initial publication remains disabled until final source admission')
const uri = new URL(process.env.DATABASE_URI || '')
if (uri.hostname !== 'staging-restored-2023-11-24.cebnkf7xfvrc.us-east-1.rds.amazonaws.com' || uri.pathname !== '/resource_cms') throw Error('Only the designated staging CMS database is permitted')
if (!Array.isArray(baseline) || baseline.length !== descriptor.records || new Set(baseline.map(d => d.id)).size !== baseline.length || new Set(baseline.map(d => d.path)).size !== baseline.length || baseline.some(d => !Number.isSafeInteger(d.id))) throw Error('Complete unique native initial inventory required')
for (const file of [values.baseline, values.credentials, ...(values.navigation ? [values.navigation] : [])]) if (fs.statSync(file).mode & 0o077) throw Error('Private input permissions must exclude group and other users')
process.env.WEBSITE_PAGE_PUBLICATION_SCOPE = 'pages'
const app = path.resolve(import.meta.dirname, '../../apps/cms'), require = createRequire(app + '/package.json')
const { getPayload } = await import(pathToFileURL(require.resolve('payload'))), { sql } = await import(pathToFileURL(require.resolve('@payloadcms/db-postgres')))
const config = (await import(pathToFileURL(app + '/src/payload.config.ts'))).default
const { publishApprovedInitialRecord, publishApprovedInitialNavigation } = await import(pathToFileURL(app + '/src/lib/website-initial-admission.ts'))
const payload = await getPayload({ config }), credentials = JSON.parse(fs.readFileSync(values.credentials)), results = []
let transactionID, phase = 'reading'
try {
  const login = await payload.login({ collection: 'users', data: { email: credentials.email, password: credentials.password } })
  if (login.user.role !== 'admin') throw Error('Native administrator authentication required')
  const req = { payload, user: { ...login.user, collection: 'users' }, context: {}, headers: new Headers() }
  if (values.apply) {
    transactionID = await payload.db.beginTransaction(); req.transactionID = transactionID; phase = 'writing'
    const tx = payload.db.sessions[transactionID].db, ids = sql.join(baseline.map(d => sql`${d.id}`), sql`, `)
    await tx.execute(sql`SELECT id FROM site_pages WHERE id IN (${ids}) ORDER BY id FOR UPDATE`)
    await tx.execute(sql`SELECT id FROM _site_pages_v WHERE parent_id IN (${ids}) ORDER BY id FOR UPDATE`)
    await tx.execute(sql`SELECT id FROM website_navigation ORDER BY id FOR UPDATE`)
    await tx.execute(sql`SELECT id FROM _website_navigation_v ORDER BY id FOR UPDATE`)
  }
  for (const source of baseline) {
    const latest = await payload.findByID({ collection: 'website-pages', id: source.id, draft: true, depth: 0, overrideAccess: false, req })
    if (source.path === '/') { results.push({ id: source.id, path: '/', state: 'home_preserved', revision: latest.contentRevision }); continue }
    if (values.apply) results.push({ ...await publishApprovedInitialRecord(req, source), state: 'baseline_published' })
    else results.push({ id: source.id, path: source.path, state: latest.contentRevision === source.contentRevision ? 'unchanged_initial_baseline' : 'human_draft_retained_on_admission', expected: source.contentRevision, actual: latest.contentRevision })
  }
  if (values.apply) {
    results.push({ global: 'website-navigation', ...await publishApprovedInitialNavigation(req, navigation), state: 'navigation_baseline_published' })
    phase = 'committing'
    fs.writeFileSync(values.report, JSON.stringify({ state: 'COMMITTING', baselineImportRevision: descriptor.baselineImportRevision, results }, null, 2), { mode: 0o600 })
    await payload.db.commitTransaction(transactionID)
    phase = 'committed'
  }
  fs.writeFileSync(values.report, JSON.stringify({ checkedAt: new Date().toISOString(), state: values.apply ? 'INITIAL_BASELINE_PUBLISHED' : 'DRY_RUN', baselineImportRevision: descriptor.baselineImportRevision, results, humanChangesPublished: false, automaticConsumerActivated: false }, null, 2), { mode: 0o600 })
} catch (error) {
  if (transactionID && phase !== 'committed') { try { await payload.db.rollbackTransaction(transactionID) } catch {} }
  fs.writeFileSync(values.report, JSON.stringify({ state: ['committing', 'committed'].includes(phase) ? 'COMMIT_OUTCOME_REQUIRES_READBACK' : 'HELD_ROLLED_BACK', error: String(error.message).slice(0, 300), results, websiteWrites: 0 }, null, 2), { mode: 0o600 })
  throw error
} finally { await payload.db.destroy?.() }
process.exit(0)
