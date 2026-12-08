import type { CollectionConfig } from 'payload'
import { isCmsAdmin, isCmsEditor } from '../lib/cms-access.ts'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
    create: isCmsEditor,
    update: isCmsEditor,
    delete: isCmsAdmin,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: 'caption',
      type: 'text',
    },
  ],
  upload: { staticDir: process.env.CMS_MEDIA_DIR || 'media', mimeTypes: ['image/*', 'application/pdf'], },
}
