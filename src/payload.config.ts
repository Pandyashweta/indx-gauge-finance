import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Sectors } from './collections/Sectors'
import { Symbols } from './collections/Symbols'
import { Comparisons } from './collections/Comparisons'
import { Glossary } from './collections/Glossary'
import { Guides } from './collections/Guides'
import { Posts } from './collections/Posts'
import { Pages } from './collections/Pages'
import { ContactSubmissions } from './collections/ContactSubmissions'

import { MarketDataSettings } from './globals/MarketDataSettings'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const isPostgres = process.env.DATABASE_URI?.startsWith('postgres') || process.env.DATABASE_URI?.startsWith('postgresql')

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    Media,
    Sectors,
    Symbols,
    Comparisons,
    Glossary,
    Guides,
    Posts,
    Pages,
    ContactSubmissions,
  ],
  globals: [
    MarketDataSettings,
    SiteSettings,
  ],
  editor: lexicalEditor({}),
  secret: process.env.PAYLOAD_SECRET || 'e799b642cd7cf57be916301389c9339e083c2718e88e2c45e',
  db: isPostgres
    ? postgresAdapter({
        pool: {
          connectionString: process.env.DATABASE_URI || '',
        },
      })
    : sqliteAdapter({
        client: {
          url: process.env.DATABASE_URI || 'file:./payload.db',
        },
      }),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
