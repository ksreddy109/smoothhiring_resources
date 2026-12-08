import { isCmsAdmin } from './cms-access.ts'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import type { Endpoint, PayloadRequest } from 'payload'

export function createPublicationAPI(scope: 'resources' | 'home' = 'resources') {
const table = scope === 'resources' ? 'resource_publications' : 'website_page_publications'
const stateEnum = `enum_${table}_state`
const lockKey = scope === 'resources' ? 77340219 : 77340220
const schemaVersion = scope === 'resources' ? 'resource-publication.v1' : 'website-page-publication.v1'
const envPrefix = scope === 'resources' ? 'RESOURCE' : 'WEBSITE_PAGE'
const declaredScope = scope === 'home' && process.env.WEBSITE_PAGE_PUBLICATION_SCOPE === 'pages' ? 'pages' : scope
const fail = (code: string, status = 409) => Object.assign(new Error(code), { status })
const digest = (s: string) => createHash('sha256').update(s).digest('hex')
const equal = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y) }
const allowedErrors = ['BUILD_FAILED', 'VALIDATION_FAILED', 'DELIVERY_UNKNOWN', 'STALE_REVISION']
const actions: Record<string, string[]> = {
  claim: ['workerId', 'leaseSeconds', 'buildScope'], renew: ['leaseToken', 'revision', 'leaseSeconds'], check: ['leaseToken', 'revision'],
  'record-build-intent': ['leaseToken', 'revision', 'sourceArtifact', 'sourceVersion', 'sourceCommit', 'sourcePackageSha256', 'idempotencyToken'],
  'record-build': ['leaseToken', 'revision', 'buildId'], 'begin-release': ['leaseToken', 'revision', 'buildId'],
  complete: ['leaseToken', 'revision', 'receipt'], fail: ['leaseToken', 'revision', 'errorCode', 'summary'], status: ['revision'],
}
function resources(rows: any[]) {
  const result = new Map<string, any>()
  for (const row of rows) {
    const old = result.get(row.resource_id)
    const withdrawn = new Set<string>(old?.withdrawnPaths || [])
    if (row.previous_published_path && row.previous_published_path !== row.published_path) withdrawn.add(row.previous_published_path)
    result.set(row.resource_id, { resourceId: row.resource_id, operation: row.operation, resourceRevision: row.resource_revision, publishedPath: row.published_path ?? null, previousPublishedPath: old?.previousPublishedPath ?? row.previous_published_path ?? null, withdrawnPaths: [...withdrawn] })
  }
  return [...result.values()]
}
async function handler(action: string, req: PayloadRequest) {
  const expected = process.env[`${envPrefix}_PUBLICATION_WORKER_TOKEN`] || ''
  const auth = req.headers.get('authorization') || ''
  if (expected.length < 32) return Response.json({ error: 'WORKER_NOT_CONFIGURED' }, { status: 503 })
  if (!auth.startsWith('Bearer ') || !equal(auth.slice(7), expected)) return Response.json({ error: 'UNAUTHORIZED' }, { status: 401 })
  let data: any
  try {
    if (!req.text) throw fail('INVALID_REQUEST', 400)
    const raw = await req.text()
    if (raw.length > 4096) throw fail('INVALID_REQUEST', 400)
    data = JSON.parse(raw)
    if (!data || Array.isArray(data) || typeof data !== 'object' || Object.keys(data).some(k => !actions[action].includes(k))) throw fail('INVALID_REQUEST', 400)
    if (action === 'claim' && (typeof data.workerId !== 'string' || !/^[A-Za-z0-9_.:-]{1,100}$/.test(data.workerId))) throw fail('INVALID_REQUEST', 400)
    if (data.leaseSeconds !== undefined && (!Number.isInteger(data.leaseSeconds) || data.leaseSeconds < 30 || data.leaseSeconds > 900)) throw fail('INVALID_REQUEST', 400)
    if (action !== 'claim' && (!Number.isSafeInteger(data.revision) || data.revision < 1)) throw fail('INVALID_REQUEST', 400)
    if (!['claim', 'status'].includes(action) && (typeof data.leaseToken !== 'string' || !/^[a-f0-9]{64}$/.test(data.leaseToken))) throw fail('INVALID_REQUEST', 400)
    if (data.buildId !== undefined && (typeof data.buildId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9:/_.-]{0,199}$/.test(data.buildId))) throw fail('INVALID_REQUEST', 400)
    if (action === 'fail' && (!allowedErrors.includes(data.errorCode) || (data.summary !== undefined && (typeof data.summary !== 'string' || data.summary.length > 500)))) throw fail('INVALID_REQUEST', 400)
    if (action === 'complete' && (!data.receipt || Array.isArray(data.receipt) || typeof data.receipt !== 'object' || JSON.stringify(data.receipt).length > 2000 || Object.keys(data.receipt).some(k => !['sourceCommit', 'manifestSha256', 'buildId', 'artifactPrefix'].includes(k)))) throw fail('INVALID_REQUEST', 400)
    if (action === 'record-build-intent') for (const k of ['sourceArtifact', 'sourceVersion', 'sourceCommit', 'sourcePackageSha256', 'idempotencyToken']) if (typeof data[k] !== 'string' || data[k].length > 500 || !data[k].length) throw fail('INVALID_REQUEST', 400)
  } catch (e: any) { return Response.json({ error: e.status ? e.message : 'INVALID_REQUEST' }, { status: 400 }) }
  if (action === 'claim' && ((declaredScope === 'pages' && data.buildScope !== 'pages-only') || (data.buildScope !== undefined && data.buildScope !== declaredScope + '-only'))) return Response.json({ error: 'BUILD_SCOPE_MISMATCH' }, { status: 409 })
  let client
  try { client = await req.payload.db.pool.connect() } catch { return Response.json({ error: 'PUBLICATION_STORAGE_UNAVAILABLE' }, { status: 503 }) }
  try {
    await client.query('BEGIN')
    await client.query(`SELECT pg_advisory_xact_lock(${lockKey})`)
    await client.query(`INSERT INTO ${table}(kind,event_key,state,attempts,created_at,updated_at) VALUES('queue','__queue','idle',0,NOW(),NOW()) ON CONFLICT(event_key) DO NOTHING`)
    let q = (await client.query(`SELECT *, EXTRACT(EPOCH FROM clock_timestamp())*1000 AS server_now FROM ${table} WHERE event_key='__queue' FOR UPDATE`)).rows[0]
    const now = Number(q.server_now)
    const latest = Number((await client.query(`SELECT COALESCE(MAX(id),0) AS revision FROM ${table} WHERE kind='job'`)).rows[0].revision)
    const commit = async (body: any, status = 200) => { await client.query('COMMIT'); return Response.json({ schemaVersion, ...body }, { status, headers: { 'Cache-Control': 'no-store' } }) }
    const clearLease = async (state = 'idle') => client.query(`UPDATE ${table} SET state=$1,lease_hash=NULL,lease_owner=NULL,lease_expires_at=NULL,updated_at=NOW() WHERE id=$2`, [state, q.id])
    if (action === 'status') return await commit({ state: q.state, revision: data.revision, latestRevision: latest, completedRevision: q.completed_revision == null ? null : Number(q.completed_revision), buildId: q.build_id ?? null, buildIntent: q.build_intent ?? null, releaseKey: q.release_key ?? null })
    if (q.lease_hash && new Date(q.lease_expires_at).getTime() <= now) {
      const uncertain = q.state === 'releasing' || (q.build_intent && !q.build_id)
      await client.query(`UPDATE ${table} SET state=CASE WHEN $1 THEN 'attention'::${stateEnum} WHEN attempts>=8 THEN 'failed'::${stateEnum} ELSE 'retry'::${stateEnum} END,error_code=$2,available_at=NOW(),updated_at=NOW() WHERE kind='job' AND id<=$3 AND state IN('pending','retry')`, [uncertain, uncertain ? 'DELIVERY_UNKNOWN' : 'LEASE_EXPIRED', q.claimed_revision])
      await clearLease(uncertain ? 'attention' : 'idle')
      q = { ...q, lease_hash: null, state: uncertain ? 'attention' : 'idle' }
    }
    if (action === 'claim') {
      if (q.state === 'attention') return await commit({ state: 'attention', error: 'RECONCILIATION_REQUIRED', revision: q.claimed_revision, buildId: q.build_id ?? null, buildIntent: q.build_intent ?? null, releaseKey: q.release_key ?? null })
      if (q.lease_hash) return await commit({ state: 'busy', leaseExpiresAt: q.lease_expires_at })
      const resume = q.build_id && q.build_intent && Number(q.claimed_revision) > Number(q.completed_revision || 0) && q.state !== 'attention'
      const pending = (await client.query(`SELECT * FROM ${table} WHERE kind='job' AND state IN('pending','retry') ORDER BY id DESC LIMIT 1`)).rows[0]
      if (!pending || (!resume && new Date(pending.available_at).getTime() > now)) return await commit({ state: 'idle' })
      const revision = resume ? Number(q.claimed_revision) : pending.id, token = randomBytes(32).toString('hex'), expiry = new Date(now + (data.leaseSeconds || 180) * 1000).toISOString()
      const rows = (await client.query(`UPDATE ${table} SET attempts=attempts+1,updated_at=NOW() WHERE kind='job' AND id<=$1 AND state IN('pending','retry') RETURNING *`, [revision])).rows.sort((a: any, b: any) => a.id - b.id)
      await client.query(`UPDATE ${table} SET state='building',lease_hash=$1,lease_owner=$2,lease_expires_at=$3,claimed_revision=$4,build_id=CASE WHEN $6 THEN build_id ELSE NULL END,build_intent=CASE WHEN $6 THEN build_intent ELSE NULL END,release_key=NULL,error_code=NULL,updated_at=NOW() WHERE id=$5`, [digest(token), data.workerId, expiry, revision, q.id, Boolean(resume)])
      return await commit({ state: 'claimed', revision, leaseToken: token, leaseExpiresAt: expiry, resources: resources(rows), ...(resume ? { resumeBuildId: q.build_id, buildIntent: q.build_intent } : {}), target: 'v2', buildScope: declaredScope + '-only' })
    }
    if (!q.lease_hash || !equal(q.lease_hash, digest(data.leaseToken)) || Number(q.claimed_revision) !== data.revision || new Date(q.lease_expires_at).getTime() <= now) throw fail('LEASE_LOST')
    if (action === 'renew') {
      const expiry = new Date(now + (data.leaseSeconds || 180) * 1000).toISOString()
      await client.query(`UPDATE ${table} SET lease_expires_at=$1,updated_at=NOW() WHERE id=$2`, [expiry, q.id]); return await commit({ state: 'renewed', leaseExpiresAt: expiry })
    }
    if (action === 'check') return await commit({ state: latest > data.revision ? 'stale' : 'current', revision: data.revision, latestRevision: latest })
    if (action === 'record-build-intent') {
      if (q.state !== 'building' || latest > data.revision) throw fail('STALE_REVISION')
      const configuredArtifact = process.env[`${envPrefix}_PUBLICATION_SOURCE_ARTIFACT`], configuredVersion = process.env[`${envPrefix}_PUBLICATION_SOURCE_VERSION`]
      if (process.env.NODE_ENV === 'production' && (!configuredArtifact || !configuredVersion)) throw fail('PUBLICATION_SOURCE_NOT_CONFIGURED', 503)
      if ((configuredArtifact && data.sourceArtifact !== configuredArtifact) || (configuredVersion && data.sourceVersion !== configuredVersion)) throw fail('BUILD_SOURCE_MISMATCH', 400)
      const sourceCommit = process.env[`${envPrefix}_SOURCE_COMMIT`], sourcePackageSha256 = process.env[`${envPrefix}_SOURCE_PACKAGE_SHA256`]
      if (process.env.NODE_ENV === 'production' && (!sourceCommit || !sourcePackageSha256)) throw fail('PUBLICATION_SOURCE_NOT_CONFIGURED', 503)
      if ((sourceCommit && data.sourceCommit !== sourceCommit) || (sourcePackageSha256 && data.sourcePackageSha256 !== sourcePackageSha256)) throw fail('BUILD_SOURCE_MISMATCH', 400)
      const intent = { sourceArtifact: data.sourceArtifact, sourceVersion: data.sourceVersion, ...(sourceCommit ? { sourceCommit, sourcePackageSha256 } : {}), idempotencyToken: data.idempotencyToken }
      if (q.build_intent && Object.keys(intent).some(k => q.build_intent[k] !== intent[k as keyof typeof intent])) throw fail('BUILD_INTENT_CONFLICT')
      await client.query(`UPDATE ${table} SET build_intent=$1::jsonb,updated_at=NOW() WHERE id=$2`, [JSON.stringify(intent), q.id]);return await commit({ state: 'build_intent_recorded', revision: data.revision })
    }
    if (action === 'record-build') {
      if (!data.buildId || !q.build_intent) throw fail('BUILD_INTENT_REQUIRED')
      if (q.build_id && q.build_id !== data.buildId) throw fail('BUILD_ID_CONFLICT')
      await client.query(`UPDATE ${table} SET build_id=$1,updated_at=NOW() WHERE id=$2`, [data.buildId, q.id]);await client.query(`UPDATE ${table} SET build_id=$1,build_intent=$2::jsonb WHERE kind='job' AND id<=$3 AND state IN('pending','retry')`, [data.buildId,JSON.stringify(q.build_intent),data.revision]);return await commit({ state: 'build_recorded', buildId: data.buildId, revision: data.revision })
    }
    if (action === 'begin-release') {
      if (!q.build_intent || !q.build_id) throw fail('BUILD_REQUIRED')
      if (latest > data.revision) throw fail('STALE_REVISION')
      if (q.build_id && data.buildId !== q.build_id) throw fail('BUILD_ID_CONFLICT')
      const releaseKey = `cms-${scope === 'resources' ? 'resources' : declaredScope}-${data.revision}`
      await client.query(`UPDATE ${table} SET state='releasing',release_key=$1,updated_at=NOW() WHERE id=$2`, [releaseKey, q.id]);return await commit({ state: 'releasing', releaseKey, revision: data.revision })
    }
    if (action === 'complete') {
      if (q.state !== 'releasing') throw fail('RELEASE_STATE_REQUIRED')
      if (q.build_id && data.receipt.buildId !== q.build_id) throw fail('BUILD_ID_CONFLICT')
      await client.query(`UPDATE ${table} SET state='completed',receipt=$1::jsonb,error_code=NULL,error_summary=NULL,updated_at=NOW() WHERE kind='job' AND id<=$2 AND state IN('pending','retry')`, [JSON.stringify(data.receipt), data.revision])
      await client.query(`UPDATE ${table} SET completed_revision=$1,receipt=$2::jsonb,build_id=NULL,build_intent=NULL,release_key=NULL,updated_at=NOW() WHERE id=$3`, [data.revision, JSON.stringify(data.receipt), q.id]);await clearLease()
      return await commit({ state: latest > data.revision ? 'completed_more_pending' : 'completed', revision: data.revision, latestRevision: latest })
    }
    const uncertain = data.errorCode === 'DELIVERY_UNKNOWN' || q.state === 'releasing' || (q.build_intent && !q.build_id)
    const maxAttempts = Number((await client.query(`SELECT COALESCE(MAX(attempts),0) AS attempts FROM ${table} WHERE kind='job' AND id<=$1 AND state IN('pending','retry')`, [data.revision])).rows[0].attempts)
    const state = uncertain ? 'attention' : maxAttempts >= 8 ? 'failed' : 'retry'
    await client.query(`UPDATE ${table} SET state=$1,error_code=$2,error_summary=$3,available_at=$4,updated_at=NOW() WHERE kind='job' AND id<=$5 AND state IN('pending','retry')`, [state, data.errorCode, data.summary || null, new Date(now + Math.min(3600, 5 * 2 ** maxAttempts) * 1000).toISOString(), data.revision]);await clearLease(uncertain ? 'attention' : 'idle');if (!uncertain) await client.query(`UPDATE ${table} SET build_id=NULL,build_intent=NULL,release_key=NULL WHERE id=$1`,[q.id]);return await commit({ state })
  } catch (e: any) {
    await client.query('ROLLBACK')
    return Response.json({ error: e.status ? e.message : 'PUBLICATION_STORAGE_UNAVAILABLE' }, { status: e.status || 503, headers: { 'Cache-Control': 'no-store' } })
  } finally { client.release() }
}
const publicationEndpoints: Endpoint[] = Object.keys(actions).map(action => ({ path: `/${action}`, method: 'post' as const, handler: req => handler(action, req) }))

/** Native authenticated operator recovery; never a worker-token self-clear of unknown outcomes. */
const retryPublicationEndpoint: Endpoint = { path: '/retry', method: 'post', handler: async req => {
  if (!req.user) return Response.json({ error: 'UNAUTHORIZED' }, { status: 401 })
  if (!isCmsAdmin({ req })) return Response.json({ error: 'FORBIDDEN' }, { status: 403 })
  let data: any
  try {
    if (!req.text) throw Error()
    const raw = await req.text(); if (raw.length > 4096) throw Error(); data = JSON.parse(raw)
    if (!data || Object.keys(data).some(k => !['revision', 'resolution', 'receipt'].includes(k)) || !Number.isSafeInteger(data.revision) || data.revision < 1 || !['reconciled-no-effect', 'release-confirmed'].includes(data.resolution)) throw Error()
    if (data.resolution === 'release-confirmed' && (!data.receipt || typeof data.receipt.manifestSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(data.receipt.manifestSha256) || JSON.stringify(data.receipt).length > 2000)) throw Error()
  } catch { return Response.json({ error: 'INVALID_REQUEST' }, { status: 400 }) }
  const client = await req.payload.db.pool.connect()
  try {
    await client.query('BEGIN'); await client.query(`SELECT pg_advisory_xact_lock(${lockKey})`)
    const q = (await client.query(`SELECT * FROM ${table} WHERE event_key='__queue' FOR UPDATE`)).rows[0]
    if (q?.lease_hash && new Date(q.lease_expires_at).getTime() > Date.now()) throw fail('ACTIVE_LEASE')
    const state = data.resolution === 'release-confirmed' ? 'completed' : 'retry'
    const result = await client.query(`UPDATE ${table} SET state=$1::${stateEnum},attempts=CASE WHEN $1::text='retry' THEN 0 ELSE attempts END,available_at=NOW(),error_summary=$2,receipt=COALESCE($3::jsonb,receipt),updated_at=NOW() WHERE kind='job' AND id<=$4 AND state IN('attention','failed') RETURNING id`, [state, `Operator ${String(req.user.id)}: ${data.resolution}`, data.receipt ? JSON.stringify(data.receipt) : null, data.revision])
    if (!result.rowCount) throw fail('NO_RECOVERY_JOBS')
    await client.query(`UPDATE ${table} SET state='idle',lease_hash=NULL,lease_owner=NULL,lease_expires_at=NULL,build_id=NULL,build_intent=NULL,release_key=NULL,updated_at=NOW() WHERE event_key='__queue'`)
    await client.query('COMMIT'); return Response.json({ state, revision: data.revision, recoveredJobs: result.rowCount })
  } catch (e: any) { await client.query('ROLLBACK'); return Response.json({ error: e.status ? e.message : 'PUBLICATION_STORAGE_UNAVAILABLE' }, { status: e.status || 503 }) } finally { client.release() }
} }

return { publicationEndpoints, retryPublicationEndpoint }
}
export const { publicationEndpoints, retryPublicationEndpoint } = createPublicationAPI()
