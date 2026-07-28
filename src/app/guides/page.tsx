import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'

export const revalidate = 300

export default async function GuidesHubPage() {
  const payload = await getPayload({ config })

  // Fetch all guides
  const guidesRes = await payload.find({
    collection: 'guides',
    limit: 100,
    sort: '-publishedAt',
  })
  const guides = guidesRes.docs

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 flex-1 w-full">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-text mb-3">
          Beginners' Financial Guides
        </h1>
        <p className="text-sm text-text-secondary max-w-xl mx-auto leading-relaxed">
          Learn how to read stock charts, understand valuation multiples, and compare investment structures through clear, jargon-free lessons.
        </p>
      </div>

      {/* Guides Grid */}
      {guides.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {guides.map((g) => {
            const authorName = typeof g.author === 'object' ? g.author.email.split('@')[0] : 'Author'
            const dateStr = new Date(g.publishedAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })

            return (
              <Link
                key={g.id}
                href={`/guides/${g.slug}`}
                className="bg-white border-thin hover:border-accent rounded-card p-6 shadow-sm hover:shadow-md transition-all-150 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    {g.tags?.map((t: any, i: number) => (
                      <span key={i} className="text-[10px] uppercase font-bold tracking-wider text-accent bg-accent-soft px-2 py-0.5 rounded">
                        {t.tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-base font-bold text-text group-hover:text-accent transition-colors mb-2">
                    {g.title}
                  </h3>
                  <p className="text-xs text-text-secondary leading-relaxed line-clamp-3 mb-6">
                    {g.excerpt}
                  </p>
                </div>
                <div className="mt-auto pt-4 border-t border-border flex items-center justify-between text-[10px] text-text-muted">
                  <span>By {authorName} · {dateStr}</span>
                  <span className="font-bold text-accent group-hover:underline">Read Guide →</span>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="bg-bg-subtle border-thin rounded-card p-12 text-center">
          <span className="text-4xl block mb-2">📚</span>
          <h4 className="text-sm font-bold text-text mb-1">No Guides Found</h4>
          <p className="text-xs text-text-secondary max-w-sm mx-auto">
            Check back later! We are working on beginner guides to help you understand market indicators.
          </p>
        </div>
      )}
    </div>
  )
}
