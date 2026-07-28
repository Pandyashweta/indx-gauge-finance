import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import RichText from '@/components/RichText'
import ChangePill from '@/components/ChangePill'
import MarketDisclosure from '@/components/MarketDisclosure'

type CompareDetailPageProps = {
  params: Promise<{
    slug: string
  }>
}

export const revalidate = 300

export async function generateMetadata({ params }: CompareDetailPageProps) {
  const payload = await getPayload({ config })
  const { slug } = await params
  
  const comparisonsRes = await payload.find({
    collection: 'comparisons',
    where: {
      slug: { equals: slug },
    },
    limit: 1,
  })
  const comparison = comparisonsRes.docs[0]

  if (!comparison) {
    return {
      title: 'Comparison Not Found | GAUGE.',
    }
  }

  return {
    title: `${comparison.title} — Key Differences & Specs | GAUGE.`,
    description: `Compare delayed price performance, valuation metrics, and risk side-by-side. Safe, educational comparison sheets.`,
  }
}

export default async function CompareDetailPage({ params }: CompareDetailPageProps) {
  const payload = await getPayload({ config })
  const { slug } = await params

  // 1. Fetch current comparison by slug
  const comparisonsRes = await payload.find({
    collection: 'comparisons',
    where: {
      slug: { equals: slug },
    },
    limit: 1,
  })
  const comparison = comparisonsRes.docs[0]

  if (!comparison) {
    notFound()
  }

  // 2. Safely fetch symbol records
  const idA = typeof comparison.symbolA === 'object' ? comparison.symbolA.id : comparison.symbolA
  const idB = typeof comparison.symbolB === 'object' ? comparison.symbolB.id : comparison.symbolB

  const symbolA = await payload.findByID({ collection: 'symbols', id: idA })
  const symbolB = await payload.findByID({ collection: 'symbols', id: idB })

  const capA = symbolA.marketCap
    ? (symbolA.marketCap >= 1e12
        ? `$${(symbolA.marketCap / 1e12).toFixed(2)}T`
        : `$${(symbolA.marketCap / 1e9).toFixed(2)}B`)
    : 'N/A'

  const capB = symbolB.marketCap
    ? (symbolB.marketCap >= 1e12
        ? `$${(symbolB.marketCap / 1e12).toFixed(2)}T`
        : `$${(symbolB.marketCap / 1e9).toFixed(2)}B`)
    : 'N/A'

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 flex-1 w-full">
      {/* Back Link */}
      <div className="mb-6">
        <Link href="/compare" className="text-xs font-semibold text-accent hover:underline flex items-center gap-1">
          ← Back to Comparisons Hub
        </Link>
      </div>

      {/* Comparison Title */}
      <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-text mb-2">
        {comparison.title}
      </h1>
      <p className="text-xs text-text-secondary mb-8 leading-relaxed">
        Understand the primary differences between {symbolA.companyName} ({symbolA.ticker}) and {symbolB.companyName} ({symbolB.ticker}) based on key metrics and structural overlays.
      </p>

      {/* 1. Side-by-Side Spec Table */}
      <div className="bg-white border-thin rounded-card overflow-hidden shadow-sm mb-8">
        <div className="p-4 border-b border-border bg-bg-subtle">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text">Quantitative Spec Comparison</h3>
          <span className="text-[10px] text-text-muted mt-0.5 block">Quotes delayed ~15 minutes</span>
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-bg-subtle text-[10px] font-bold uppercase tracking-wider text-text-secondary border-b border-border">
              <th className="px-5 py-3">Metric</th>
              <th className="px-5 py-3 border-l border-border select-all">{symbolA.ticker}</th>
              <th className="px-5 py-3 border-l border-border select-all">{symbolB.ticker}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-semibold">
            <tr>
              <td className="px-5 py-4 font-bold text-text-secondary">Company Name</td>
              <td className="px-5 py-4 border-l border-border text-text">{symbolA.companyName}</td>
              <td className="px-5 py-4 border-l border-border text-text">{symbolB.companyName}</td>
            </tr>
            <tr>
              <td className="px-5 py-4 font-bold text-text-secondary">Exchange</td>
              <td className="px-5 py-4 border-l border-border text-text-secondary uppercase">{symbolA.exchange}</td>
              <td className="px-5 py-4 border-l border-border text-text-secondary uppercase">{symbolB.exchange}</td>
            </tr>
            <tr>
              <td className="px-5 py-4 font-bold text-text-secondary">Latest Price</td>
              <td className="px-5 py-4 border-l border-border text-text tabular-nums">${symbolA.lastPrice.toFixed(2)}</td>
              <td className="px-5 py-4 border-l border-border text-text tabular-nums">${symbolB.lastPrice.toFixed(2)}</td>
            </tr>
            <tr>
              <td className="px-5 py-4 font-bold text-text-secondary">Today's Change</td>
              <td className="px-5 py-4 border-l border-border tabular-nums">
                <ChangePill changePercent={symbolA.changePercent} />
              </td>
              <td className="px-5 py-4 border-l border-border tabular-nums">
                <ChangePill changePercent={symbolB.changePercent} />
              </td>
            </tr>
            <tr>
              <td className="px-5 py-4 font-bold text-text-secondary">Market Cap</td>
              <td className="px-5 py-4 border-l border-border text-text tabular-nums">{capA}</td>
              <td className="px-5 py-4 border-l border-border text-text tabular-nums">{capB}</td>
            </tr>
            <tr>
              <td className="px-5 py-4 font-bold text-text-secondary">P/E Ratio</td>
              <td className="px-5 py-4 border-l border-border text-text tabular-nums">{symbolA.peRatio || 'N/A'}</td>
              <td className="px-5 py-4 border-l border-border text-text tabular-nums">{symbolB.peRatio || 'N/A'}</td>
            </tr>
            <tr>
              <td className="px-5 py-4 font-bold text-text-secondary">Dividend Yield</td>
              <td className="px-5 py-4 border-l border-border text-text tabular-nums">
                {symbolA.dividendYield ? `${symbolA.dividendYield.toFixed(2)}%` : '0.00%'}
              </td>
              <td className="px-5 py-4 border-l border-border text-text tabular-nums">
                {symbolB.dividendYield ? `${symbolB.dividendYield.toFixed(2)}%` : '0.00%'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 2. Qualitative Verdict Sections */}
      <section className="bg-white border-thin rounded-card p-6 md:p-8 mb-8 shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-wider text-text mb-4">
          Qualitative Breakdown
        </h3>
        <div className="text-xs leading-relaxed text-text-secondary">
          <RichText content={comparison.verdictSections} />
        </div>
      </section>

      {/* 3. FAQs Accordion */}
      {comparison.faq && comparison.faq.length > 0 && (
        <section className="mb-8">
          <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary mb-4">
            Frequently Asked Questions
          </h3>
          <div className="space-y-4">
            {comparison.faq.map((item: any, index: number) => (
              <div key={index} className="bg-bg-subtle border-thin rounded-card p-4">
                <h4 className="text-xs font-bold text-text mb-2">{item.question}</h4>
                <p className="text-xs text-text-secondary leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Compliance warning (explicitly avoids "better to buy" framing) */}
      <div className="bg-amber-50 border border-amber-200 rounded-card p-5 my-6 text-xs text-amber-800 leading-relaxed">
        <strong className="block text-amber-950 font-bold mb-1">⚖️ Educational Notice</strong>
        <p>
          Determining whether {symbolA.ticker} or {symbolB.ticker} is "better" depends entirely on your personal investment timeline, tax situations, and risk tolerance. GAUGE. provides this data side-by-side purely for learning purposes. We do not issue buy, sell, or hold recommendations, and encourage you to speak with a certified financial planner.
        </p>
      </div>

      {/* Market Disclosure */}
      <MarketDisclosure />
    </div>
  )
}
