import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import path from 'path'
import { readFileSync } from 'fs'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { WebsiteNavigation } from './globals/WebsiteNavigation.ts'
import { WebsitePages } from './collections/WebsitePages.ts'
import { WebsitePagePublications } from './collections/WebsitePagePublications.ts'
import { Users } from './collections/Users.ts'
import { Media } from './collections/Media.ts'
import { ResourcePublications } from './collections/ResourcePublications.ts'
import { ResourcePages } from './collections/ResourcePages.ts'
import { HelpPages } from './collections/HelpPages.ts'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const payloadSecret = process.env.PAYLOAD_SECRET
if (!payloadSecret || payloadSecret.length < 32 || payloadSecret === 'fallback-secret-change-in-production') {
  throw new Error('Set a private PAYLOAD_SECRET of at least 32 characters before starting the CMS.')
}
const origin = (value: string): string => {
  const url = new URL(value)
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if ((url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback)) || url.username || url.password || url.search || url.hash || (url.pathname !== '/' && url.pathname !== '')) {
    throw new Error('CMS origins must be explicit HTTPS origins or local loopback origins.')
  }
  return url.origin
}
const remoteDatabase = !['localhost', '127.0.0.1', '[::1]'].includes(new URL(process.env.DATABASE_URI || 'postgresql://localhost').hostname)
const databaseCA = process.env.DATABASE_SSL_CA_FILE
if (remoteDatabase && !databaseCA) throw new Error('Remote CMS databases require a verified TLS CA file.')
const serverURL = origin(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3002')
const allowedOrigins = [...new Set([
  serverURL,
  ...(process.env.RESOURCES_ALLOWED_ORIGINS || process.env.RESOURCES_URL || 'http://localhost:3000').split(',').filter(Boolean).map(value => origin(value.trim())),
])]

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: '— SmoothHiring Resources CMS',
    },
  },
  globals: [WebsiteNavigation],
  collections: [Users, Media, ResourcePages, ResourcePublications, WebsitePages, WebsitePagePublications, HelpPages],
  editor: lexicalEditor(),
  serverURL,
  secret: payloadSecret,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    push: process.env.NODE_ENV !== 'production' && !remoteDatabase,
    pool: {
      connectionString: process.env.DATABASE_URI || '',
      ...(databaseCA ? { ssl: { ca: readFileSync(databaseCA, 'utf8'), rejectUnauthorized: true } } : {}),
    },
  }),
  plugins: [
    seoPlugin({
      collections: ['resource-pages'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => {
        const title = doc?.title as string | undefined
        return title ? `${title} — SmoothHiring Resources` : 'SmoothHiring Resources'
      },
      generateDescription: ({ doc }) => (doc?.description as string | undefined) || '',
      generateURL: ({ doc }) => {
        const base = process.env.RESOURCES_PUBLIC_URL || 'https://resources.smoothhiring.com'
        const urlPath = (doc?.urlPath as string | undefined) ?? ''
        const segment = urlPath ? `${urlPath}/` : ''
        return `${base}/resources/${segment}`
      },
    }),
  ],
  cors: allowedOrigins,
  csrf: allowedOrigins,
})
