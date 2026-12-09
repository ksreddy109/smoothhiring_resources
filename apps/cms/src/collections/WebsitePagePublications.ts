import type { CollectionConfig } from 'payload'
import { ResourcePublications } from './ResourcePublications.ts'
import { createPublicationAPI } from '../lib/publication-api.ts'
const api = createPublicationAPI('home')
export const WebsitePagePublications: CollectionConfig = { ...ResourcePublications, slug:'website-page-publications', labels:{singular:'Website publication',plural:'Website publications'}, endpoints:[...api.publicationEndpoints,api.retryPublicationEndpoint], admin:{...ResourcePublications.admin,description:'Website publication status for the staging website.'}, fields:ResourcePublications.fields.map(field=>({...field})) }
