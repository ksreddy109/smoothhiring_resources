import { REST_DELETE, REST_GET, REST_PATCH, REST_POST } from '@payloadcms/next/routes'
import config from '@payload-config'

const payloadGet = REST_GET(config)
export const GET: typeof payloadGet = async (...args) => {
  const response = await payloadGet(...args)
  response.headers.set('Cache-Control', 'no-store')
  return response
}
export const POST = REST_POST(config)
export const DELETE = REST_DELETE(config)
export const PATCH = REST_PATCH(config)
