import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import RichText from '@/components/RichText'

type GlossaryDetailPageProps = {
  params: Promise<{
    term: string
  }>
}

export const revalidate = 300

export async function generateMetadata({ params }: GlossaryDetailPageProps) {
  const payload = await getPayload({ config })
  const { term } = await params
  
  const termRes = await payload.find({
    collection: 'glossary',
    where: {
      slug: { equals: term },
    },
    limit: 1,
  })
  const termDoc = termRes.docs[0]

  if (!termDoc) {
    return {
      title: 'Term Not Found | GAUGE.',
    }
  }

  return {
    title: `What Is ${termDoc.term}? definition & Practical Example | GAUGE.`,
    description: `${termDoc.shortDefinition}`,
  }
}

export default async function GlossaryDetailPage({ params }: GlossaryDetailPageProps) {
  const payload = await getPayload({ config })
  const { term } = await params

  // 1. Fetch current glossary term by slug
  const termRes = await payload.find({
    collection: 'glossary',
    where: {
      slug: { equals: term },
    },
    limit: 1,
  })
  const termDoc = termRes.docs[0]

  if (!termDoc) {
    notFound()
  }

  // 2. Fetch related guides (limit 3)
  const guidesRes = await payload.find({
    collection: 'guides',
    limit: 3,
  })
  const relatedGuides = guidesRes.docs

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 flex-1 w-full">
      {/* Back Link */}
      <div className="mb-6">
        <Link href="/glossary" className="text-xs font-semibold text-accent hover:underline flex items-center gap-1">
          ← Back to Glossary Index
        </Link>
      </div>

      {/* Term Heading */}
      <div className="border-b border-border pb-6 mb-8">
        <span className="text-[10px] uppercase tracking-wider font-bold text-text-secondary block mb-1">
          Financial Dictionary
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-text select-all">
          {termDoc.term}
        </h1>
      </div>

      {/* Short Definition Block */}
      <div className="bg-bg-subtle border-thin rounded-card p-6 mb-8">
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary mb-2 select-none">
          Quick Definition
        </h3>
        <p className="text-xs text-text font-medium leading-relaxed">
          {termDoc.shortDefinition}
        </p>
      </div>

      {/* Long Explanation Rich Text */}
      {termDoc.longExplanation && (
        <section className="mb-8 prose max-w-none">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary mb-4 select-none">
            Detailed Explanation
          </h3>
          <div className="text-xs leading-relaxed text-text-secondary">
            <RichText content={termDoc.longExplanation} />
          </div>
        </section>
      )}

      {/* Example Box */}
      {termDoc.example && (
        <section className="bg-accent-soft/30 border border-accent/25 rounded-card p-6 mb-8">
          <h3 className="text-xs font-bold uppercase tracking-wider text-accent mb-2 select-none">
            Real-World Example
          </h3>
          <p className="text-xs text-text-secondary leading-relaxed font-medium">
            {termDoc.example}
          </p>
        </section>
      )}

      {/* Related Terms (if any) */}
      {termDoc.relatedTerms && termDoc.relatedTerms.length > 0 && (
        <section className="border-t border-border pt-8 mb-8">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary mb-4 select-none">
            Related Glossary Terms
          </h3>
          <div className="flex flex-wrap gap-2">
            {termDoc.relatedTerms.map((rt: any) => {
              const rterm = typeof rt === 'object' ? rt : null
              if (!rterm) return null
              return (
                <Link
                  key={rterm.id}
                  href={`/glossary/${rterm.slug}`}
                  className="px-3 py-1 bg-bg-subtle hover:bg-accent-soft border-thin hover:border-accent text-xs font-medium text-text-secondary hover:text-accent rounded-full transition-all-150"
                >
                  {rterm.term}
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Recommended Guides Sidebar */}
      {relatedGuides.length > 0 && (
        <section className="border-t border-border pt-8">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text mb-4 select-none">
            Recommended Investing Guides
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedGuides.map((guide) => (
              <Link
                key={guide.id}
                href={`/guides/${guide.slug}`}
                className="p-4 bg-bg-subtle hover:bg-white border-thin hover:border-accent rounded-card transition-all-150 group"
              >
                <h4 className="text-xs font-bold text-text group-hover:text-accent transition-colors mb-2">
                  {guide.title}
                </h4>
                <p className="text-[10px] text-text-secondary leading-relaxed line-clamp-2">
                  {guide.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
