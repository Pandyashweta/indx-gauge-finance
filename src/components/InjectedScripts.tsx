import { getPayload } from 'payload'
import config from '@/payload.config'

type Position = 'head' | 'bodyStart' | 'bodyEnd'

export default async function InjectedScripts({ position }: { position: Position }) {
  let html = ''
  try {
    const payload = await getPayload({ config })
    const settings = await payload.findGlobal({
      slug: 'site-settings',
    })

    if (position === 'head') html = settings?.headScripts || ''
    if (position === 'bodyStart') html = settings?.bodyStartScripts || ''
    if (position === 'bodyEnd') html = settings?.bodyEndScripts || ''
  } catch (error) {
    console.error(`Failed to inject scripts for ${position}:`, error)
    return null
  }

  if (!html.trim()) return null

  return (
    <div
      dangerouslySetInnerHTML={{ __html: html }}
      style={{ display: 'none' }}
    />
  )
}
