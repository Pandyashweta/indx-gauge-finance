'use server'

import { handleServerFunctions } from '@payloadcms/next/layouts'
import config from '@/payload.config'

export async function serverFunction(args: any) {
  return handleServerFunctions({
    ...args,
    config,
  })
}
