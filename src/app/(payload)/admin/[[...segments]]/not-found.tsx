import { NotFoundPage } from '@payloadcms/next/views'
import config from '@/payload.config'
import { importMap } from './importMap'

type Args = {
  params: Promise<{
    segments: string[]
  }>
  searchParams: Promise<{
    [key: string]: string | string[]
  }>
}

export const metadata = {
  title: 'Not Found',
}

const Page = async ({ params, searchParams }: Args) => {
  return NotFoundPage({ config, params, searchParams, importMap })
}

export default Page
