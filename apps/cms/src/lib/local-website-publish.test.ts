import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { publishLocalWebsite } from './local-website-publish.ts'

test('only same-origin local editors can start the fixed website publisher', async t => {
  const root = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'cms-publisher-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const repo = path.join(root, 'website'), modules = path.join(root, 'modules')
  fs.mkdirSync(path.join(repo, 'tools/production-website'), { recursive: true }); fs.mkdirSync(modules)
  fs.writeFileSync(path.join(repo, 'tools/production-website/publish-local-cms.mjs'), '')
  const configFile = path.join(root, 'config.json')
  fs.writeFileSync(configFile, JSON.stringify({ websiteRoot: repo, nodePath: modules, nodeBinary: process.execPath }), { mode: 0o600 })
  const before = { ...process.env }; t.after(() => { process.env = before })
  process.env.NEXT_PUBLIC_SERVER_URL = 'http://127.0.0.1:19833'; process.env.CMS_MEDIA_WRITE_ENABLED = '1'; process.env.WEBSITE_LOCAL_PUBLISH_ENABLED = '1'
  process.env.PAYLOAD_SECRET = 'must-not-reach-child'; process.env.DATABASE_URI = 'must-not-reach-child'; process.env.AWS_SECRET_ACCESS_KEY = 'must-not-reach-child'
  const req = (role: string, origin: string) => ({ user: { id: 1, collection: 'users', role }, headers: new Headers({ origin }) }) as any
  let calls = 0
  const run = (_node: string, args: string[], options: any, callback: any) => { calls++; assert.equal(args[0], path.join(repo, 'tools/production-website/publish-local-cms.mjs')); assert.equal(options.cwd, repo); assert.equal(options.env.PAYLOAD_SECRET, undefined); assert.equal(options.env.DATABASE_URI, undefined); assert.equal(options.env.AWS_SECRET_ACCESS_KEY, undefined); callback(null, JSON.stringify({ status: 'started', executionId: '11111111-1111-4111-8111-111111111111' })) }
  assert.equal((await publishLocalWebsite(req('viewer', 'http://127.0.0.1:19833'), { configFile, run })).status, 403)
  assert.equal((await publishLocalWebsite(req('editor', 'https://elsewhere.example'), { configFile, run })).status, 403)
  process.env.WEBSITE_LOCAL_PUBLISH_ENABLED = '0'; assert.equal((await publishLocalWebsite(req('editor', 'http://127.0.0.1:19833'), { configFile, run })).status, 503)
  process.env.WEBSITE_LOCAL_PUBLISH_ENABLED = '1'; const response = await publishLocalWebsite(req('editor', 'http://127.0.0.1:19833'), { configFile, run })
  assert.equal(response.status, 200); assert.equal((await response.json()).status, 'started'); assert.equal(calls, 1)
  let finish: any
  const held = publishLocalWebsite(req('editor', 'http://127.0.0.1:19833'), { configFile, run: (_node, _args, _options, callback) => { finish = callback } })
  assert.equal((await publishLocalWebsite(req('editor', 'http://127.0.0.1:19833'), { configFile, run })).status, 409)
  finish(null, JSON.stringify({ status: 'already-running', executionId: '11111111-1111-4111-8111-111111111111' })); assert.equal((await held).status, 200)
  const bad = await publishLocalWebsite(req('editor', 'http://127.0.0.1:19833'), { configFile, run: (_node, _args, _options, callback) => callback(new Error('private diagnostic'), '') })
  assert.equal(bad.status, 409); assert.doesNotMatch(JSON.stringify(await bad.json()), /private diagnostic/)
})
