import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'

export const revalidate = 300

export default async function CompareHubPage() {
  const payload = await getPayload({ config })

  // Fetch all comparisons
  const comparisonsRes = await payload.find({
    collection: 'comparisons',
    limit: 100,
    sort: 'title',
  })
  const comparisons = comparisonsRes.docs

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 flex-1 w-full">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-text mb-3">
          Stock & ETF Comparisons
        </h1>
        <p className="text-sm text-text-secondary max-w-xl mx-auto leading-relaxed">
          Compare popular stock tickers and ETF styles side by side. We evaluate key indicators, sectors, and historical differences using neutral, plain-English educational summaries.
        </p>
      </div>

      {/* Comparisons Card Grid */}
      {comparisons.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {comparisons.map((c) => {
            const symA = typeof c.symbolA === 'object' ? c.symbolA.ticker : 'A'
            const symB = typeof c.symbolB === 'object' ? c.symbolB.ticker : 'B'
            const nameA = typeof c.symbolA === 'object' ? c.symbolA.companyName : ''
            const nameB = typeof c.symbolB === 'object' ? c.symbolB.companyName : ''

            return (
              <Link
                key={c.id}
                href={`/compare/${c.slug}`}
                className="bg-white border-thin hover:border-accent rounded-card p-6 shadow-sm hover:shadow-md transition-all-150 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center gap-2 mb-3 text-xs font-bold text-accent">
                    <span className="px-2 py-0.5 bg-accent-soft rounded">{symA}</span>
                    <span>vs</span>
                    <span className="px-2 py-0.5 bg-accent-soft rounded">{symB}</span>
                  </div>
                  <h3 className="text-base font-bold text-text group-hover:text-accent transition-colors mb-2">
                    {c.title}
                  </h3>
                  <p className="text-xs text-text-secondary leading-relaxed line-clamp-2">
                    Compare delayed metrics and plain-English differences between {nameA || symA} and {nameB || symB}.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-xs font-bold text-accent">
                  <span>View Side-by-Side Specs</span>
                  <span>→</span>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="bg-bg-subtle border-thin rounded-card p-12 text-center">
          <span className="text-4xl block mb-2">⚖️</span>
          <h4 className="text-sm font-bold text-text mb-1">No Comparisons Found</h4>
          <p className="text-xs text-text-secondary max-w-sm mx-auto">
            Check back later! The operator has not published any stock comparisons yet.
          </p>
        </div>
      )}
    </div>
  )
}
