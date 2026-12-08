import type { CollectionConfig } from 'payload'
import { adminField, infrastructureHidden, isCmsAdmin, isCmsEditor, ownUserOrAdmin } from '../lib/cms-access.ts'
export const Users: CollectionConfig = {
  slug: 'users', auth: true,
  access: { admin: isCmsEditor, create: isCmsAdmin, read: ownUserOrAdmin, update: ownUserOrAdmin, delete: isCmsAdmin },
  admin: { useAsTitle: 'email', hidden: infrastructureHidden },
  fields: [
    { name: 'name', type: 'text' },
    { name: 'role', type: 'select', required: true, defaultValue: 'editor',
      options: [{ label: 'Administrator', value: 'admin' }, { label: 'Content editor', value: 'editor' }],
      access: { create: adminField, update: adminField },
      admin: { description: 'Content editors manage resources. Administrators also manage accounts and publishing operations.' },
    },
  ],
}
