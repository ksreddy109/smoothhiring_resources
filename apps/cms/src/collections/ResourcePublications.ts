import type { CollectionConfig } from 'payload'
import { infrastructureHidden, isCmsAdmin } from '../lib/cms-access.ts'
import { publicationEndpoints, retryPublicationEndpoint } from '../lib/publication-api.ts'
export const ResourcePublications: CollectionConfig = {
  slug: 'resource-publications',
  access: { read: isCmsAdmin, create: () => false, update: () => false, delete: () => false },
  admin: { hidden: infrastructureHidden, useAsTitle: 'eventKey', defaultColumns: ['id', 'kind', 'state', 'operation', 'publishedPath', 'attempts', 'errorCode', 'updatedAt'], description: 'Durable website publication status. Pending is not yet live. Attention requires release/build reconciliation before retry.' },
  endpoints: [...publicationEndpoints, retryPublicationEndpoint],
  fields: [
    { name: 'kind', type: 'select', required: true, options: ['job', 'queue'] },
    { name: 'eventKey', type: 'text', required: true, unique: true },
    { name: 'state', type: 'select', required: true, defaultValue: 'pending', options: ['idle', 'pending', 'building', 'releasing', 'completed', 'retry', 'attention', 'failed'] },
    { name: 'resourceId', type: 'text', index: true }, { name: 'operation', type: 'select', options: ['publish', 'unpublish', 'delete'] },
    { name: 'resourceRevision', type: 'text' }, { name: 'publishedPath', type: 'text' }, { name: 'previousPublishedPath', type: 'text' },
    { name: 'availableAt', type: 'date' }, { name: 'attempts', type: 'number', defaultValue: 0 },
    { name: 'leaseHash', type: 'text', access: { read: () => false }, admin: { hidden: true } },
    { name: 'leaseOwner', type: 'text' }, { name: 'leaseExpiresAt', type: 'date' }, { name: 'claimedRevision', type: 'number' }, { name: 'completedRevision', type: 'number' },
    { name: 'buildId', type: 'text' }, { name: 'buildIntent', type: 'json' }, { name: 'releaseKey', type: 'text' }, { name: 'receipt', type: 'json' },
    { name: 'errorCode', type: 'text' }, { name: 'errorSummary', type: 'textarea' },
  ],
}
