import { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const payload = await getPayload({ config })
    const settings = await payload.findGlobal({
      slug: 'site-settings',
    })
    
    const baseUrl = settings?.siteUrl || 'http://localhost:3000'

    const staticUrls = [
      { url: `${baseUrl}/`, lastModified: new Date() },
      { url: `${baseUrl}/markets`, lastModified: new Date() },
      { url: `${baseUrl}/sectors`, lastModified: new Date() },
      { url: `${baseUrl}/compare`, lastModified: new Date() },
      { url: `${baseUrl}/guides`, lastModified: new Date() },
      { url: `${baseUrl}/glossary`, lastModified: new Date() },
      { url: `${baseUrl}/blog`, lastModified: new Date() },
      { url: `${baseUrl}/about`, lastModified: new Date() },
      { url: `${baseUrl}/how-this-works`, lastModified: new Date() },
      { url: `${baseUrl}/contact`, lastModified: new Date() },
    ]

    // Fetch dynamic content
    const [symbols, sectors, comparisons, glossary, guides, posts] = await Promise.all([
      payload.find({ collection: 'symbols', limit: 100 }),
      payload.find({ collection: 'sectors', limit: 100 }),
      payload.find({ collection: 'comparisons', limit: 100 }),
      payload.find({ collection: 'glossary', limit: 100 }),
      payload.find({ collection: 'guides', limit: 100 }),
      payload.find({ collection: 'posts', limit: 100 }),
    ])

    const dynamicUrls = [
      ...symbols.docs.map((s) => ({
        url: `${baseUrl}/markets/${s.ticker}`,
        lastModified: new Date(s.lastRefreshedAt),
      })),
      ...sectors.docs.map((s) => ({
        url: `${baseUrl}/sectors/${s.slug}`,
        lastModified: new Date(),
      })),
      ...comparisons.docs.map((c) => ({
        url: `${baseUrl}/compare/${c.slug}`,
        lastModified: new Date(),
      })),
      ...glossary.docs.map((g) => ({
        url: `${baseUrl}/glossary/${g.slug}`,
        lastModified: new Date(),
      })),
      ...guides.docs.map((g) => ({
        url: `${baseUrl}/guides/${g.slug}`,
        lastModified: new Date(g.publishedAt),
      })),
      ...posts.docs.map((p) => ({
        url: `${baseUrl}/blog/${p.slug}`,
        lastModified: new Date(p.publishedAt),
      })),
    ]

    return [...staticUrls, ...dynamicUrls]
  } catch (error) {
    console.error('Failed to generate sitemap:', error)
    return [
      { url: 'http://localhost:3000/', lastModified: new Date() },
    ]
  }
}
