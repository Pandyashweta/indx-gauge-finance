import { getPayload } from 'payload'
import config from '@/payload.config'

export const revalidate = 300 // Cache for 5 minutes

export async function GET() {
  try {
    const payload = await getPayload({ config })
    const settings = await payload.findGlobal({
      slug: 'site-settings',
    })
    
    const baseUrl = settings?.siteUrl || 'http://localhost:3000'

    // Fetch guides and posts
    const [guidesRes, postsRes] = await Promise.all([
      payload.find({ collection: 'guides', limit: 20, sort: '-publishedAt' }),
      payload.find({ collection: 'posts', limit: 20, sort: '-publishedAt' }),
    ])

    const guides = guidesRes.docs
    const posts = postsRes.docs

    const rssItems = [
      ...guides.map((g) => `
        <item>
          <title>${escapeXml(g.title)}</title>
          <link>${baseUrl}/guides/${g.slug}</link>
          <guid>${baseUrl}/guides/${g.slug}</guid>
          <description>${escapeXml(g.excerpt)}</description>
          <pubDate>${new Date(g.publishedAt).toUTCString()}</pubDate>
        </item>
      `),
      ...posts.map((p) => `
        <item>
          <title>${escapeXml(p.title)}</title>
          <link>${baseUrl}/blog/${p.slug}</link>
          <guid>${baseUrl}/blog/${p.slug}</guid>
          <description>${escapeXml(p.excerpt)}</description>
          <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
        </item>
      `),
    ].join('\n')

    const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(settings?.siteName || 'GAUGE.')}</title>
    <link>${baseUrl}</link>
    <description>${escapeXml(settings?.defaultMetaDescription || 'Plain-English stock market analysis and learning.')}</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${rssItems}
  </channel>
</rss>`

    return new Response(xml, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=300',
      },
    })
  } catch (error: any) {
    console.error('Failed to generate RSS feed:', error)
    return new Response(
      `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>GAUGE.</title>
    <link>http://localhost:3000</link>
    <description>Failed to generate RSS feed.</description>
  </channel>
</rss>`,
      {
        status: 500,
        headers: { 'Content-Type': 'application/xml; charset=utf-8' },
      }
    )
  }
}

function escapeXml(unsafe: string) {
  if (!unsafe) return ''
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '&':
        return '&amp;'
      case "'":
        return '&apos;'
      case '"':
        return '&quot;'
      default:
        return c
    }
  })
}
