import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import RichText from '@/components/RichText'
import TableOfContents from '@/components/TableOfContents'

type GuideDetailPageProps = {
  params: Promise<{
    slug: string
  }>
}

export const revalidate = 300

export async function generateMetadata({ params }: GuideDetailPageProps) {
  const payload = await getPayload({ config })
  const { slug } = await params
  
  const guidesRes = await payload.find({
    collection: 'guides',
    where: {
      slug: { equals: slug },
    },
    limit: 1,
  })
  const guide = guidesRes.docs[0]

  if (!guide) {
    return {
      title: 'Guide Not Found | GAUGE.',
    }
  }

  return {
    title: `${guide.title} — Beginner Investing Guide | GAUGE.`,
    description: `${guide.excerpt}`,
  }
}

export default async function GuideDetailPage({ params }: GuideDetailPageProps) {
  const payload = await getPayload({ config })
  const { slug } = await params

  // 1. Fetch current guide by slug
  const guidesRes = await payload.find({
    collection: 'guides',
    where: {
      slug: { equals: slug },
    },
    limit: 1,
  })
  const guide = guidesRes.docs[0]

  if (!guide) {
    notFound()
  }

  // 2. Parse H2 headings dynamically for the TOC
  const headings: { text: string; id: string }[] = []
  if (guide.content && (guide.content as any).root) {
    ;(guide.content as any).root.children.forEach((node: any) => {
      if (node.type === 'heading' && node.tag === 'h2') {
        const text = node.children?.map((c: any) => c.text || '').join('') || ''
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        if (text && id) {
          headings.push({ text, id })
        }
      }
    })
  }

  const authorName = typeof guide.author === 'object' ? guide.author.email.split('@')[0] : 'Author'
  const dateStr = new Date(guide.publishedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 flex-1 w-full">
      {/* Article JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: guide.title,
            description: guide.excerpt,
            datePublished: guide.publishedAt,
            author: {
              '@type': 'Person',
              name: authorName,
            },
          }),
        }}
      />

      {/* Back Link */}
      <div className="mb-6">
        <Link href="/guides" className="text-xs font-semibold text-accent hover:underline flex items-center gap-1">
          ← Back to Guides Hub
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Main Content Area */}
        <article className="flex-1 max-w-3xl">
          {/* Header Info */}
          <div className="border-b border-border pb-6 mb-8">
            <div className="flex items-center gap-2 mb-3">
              {guide.tags?.map((t: any, i: number) => (
                <span key={i} className="text-[9px] uppercase font-extrabold tracking-wider text-accent bg-accent-soft px-2 py-0.5 rounded">
                  {t.tag}
                </span>
              ))}
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-text mb-4">
              {guide.title}
            </h1>
            <div className="text-xs text-text-muted font-medium">
              Published by <span className="text-text font-semibold">{authorName}</span> on {dateStr}
            </div>
          </div>

          {/* Excerpt Summary Callout */}
          <div className="bg-bg-subtle border-l-4 border-accent p-4 mb-8 text-xs font-medium text-text-secondary leading-relaxed">
            {guide.excerpt}
          </div>

          {/* Body Content */}
          <div className="text-xs leading-relaxed text-text-secondary">
            <RichText content={guide.content} />
          </div>
        </article>

        {/* Desktop Table of Contents Sidebar */}
        <div className="hidden lg:block lg:w-1/4">
          <TableOfContents headings={headings} />
        </div>
      </div>
    </div>
  )
}
