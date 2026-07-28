import { REST_DELETE, REST_GET, REST_OPTIONS, REST_PATCH, REST_POST, REST_PUT } from '@payloadcms/next/routes'
import config from '@/payload.config'

type RouteContext = {
  params: Promise<{
    payload: string[]
  }>
}

const wrapHandler = (handler: ReturnType<typeof REST_GET>) => {
  return async (request: Request, context: RouteContext) => {
    const params = await context.params
    const mappedContext = {
      params: Promise.resolve({
        slug: params.payload,
      }),
    }
    return handler(request, mappedContext)
  }
}

export const GET = wrapHandler(REST_GET(config))
export const POST = wrapHandler(REST_POST(config))
export const PATCH = wrapHandler(REST_PATCH(config))
export const DELETE = wrapHandler(REST_DELETE(config))
export const OPTIONS = wrapHandler(REST_OPTIONS(config))
export const PUT = wrapHandler(REST_PUT(config))
