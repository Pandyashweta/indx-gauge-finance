import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import RichText from '@/components/RichText'
import LucideIcon from '@/components/LucideIcon'
import ChangePill from '@/components/ChangePill'
import MarketDisclosure from '@/components/MarketDisclosure'

type SectorDetailPageProps = {
  params: Promise<{
    slug: string
  }>
}

export const revalidate = 300

export async function generateMetadata({ params }: SectorDetailPageProps) {
  const payload = await getPayload({ config })
  const { slug } = await params
  
  const sectorRes = await payload.find({
    collection: 'sectors',
    where: {
      slug: { equals: slug },
    },
    limit: 1,
  })
  const sector = sectorRes.docs[0]

  if (!sector) {
    return {
      title: 'Sector Not Found | GAUGE.',
    }
  }

  return {
    title: `${sector.name} Market Sector: Components & Guide | GAUGE.`,
    description: `Understand the ${sector.name} sector. Explore aggregated delayed performance changes, top stocks, and FAQs.`,
  }
}

export default async function SectorDetailPage({ params }: SectorDetailPageProps) {
  const payload = await getPayload({ config })
  const { slug } = await params

  // 1. Fetch current sector by slug
  const sectorRes = await payload.find({
    collection: 'sectors',
    where: {
      slug: { equals: slug },
    },
    limit: 1,
  })
  const sector = sectorRes.docs[0]

  if (!sector) {
    notFound()
  }

  // 2. Fetch all symbols in this sector
  const symbolsRes = await payload.find({
    collection: 'symbols',
    where: {
      sector: { equals: sector.id },
    },
    limit: 100,
    sort: 'ticker',
  })
  const sectorSymbols = symbolsRes.docs

  // 3. Fetch related guides (limit 3)
  const guidesRes = await payload.find({
    collection: 'guides',
    limit: 3,
  })
  const relatedGuides = guidesRes.docs

  // Calculate sector average today change
  const todayChange = sectorSymbols.length > 0
    ? sectorSymbols.map(s => s.changePercent).reduce((a, b) => a + b, 0) / sectorSymbols.length
    : 0

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 flex-1 w-full">
      {/* Back to Sectors Link */}
      <div className="mb-6">
        <Link href="/sectors" className="text-xs font-semibold text-accent hover:underline flex items-center gap-1">
          ← Back to Sectors Directory
        </Link>
      </div>

      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6 mb-8">
        <div className="flex items-center gap-3">
          <span className="p-3 bg-accent-soft text-accent rounded-xl">
            <LucideIcon name={sector.icon} size={28} />
          </span>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-text">
              {sector.name} Sector
            </h1>
            <span className="text-xs text-text-secondary font-medium">Market Sector Profile</span>
          </div>
        </div>

        <div className="text-left md:text-right">
          <span className="text-xs uppercase font-bold text-text-secondary block mb-1">Sector Avg Today</span>
          <ChangePill changePercent={todayChange} />
        </div>
      </div>

      {/* Main Rich Text Overview */}
      <section className="bg-white border-thin rounded-card p-6 md:p-8 mb-8 shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-wider text-text mb-4">
          Sector Overview & Market Behavior
        </h3>
        <div className="text-xs leading-relaxed text-text-secondary">
          <RichText content={sector.description} />
        </div>
      </section>

      {/* Symbols list in this sector */}
      <section className="bg-white border-thin rounded-card shadow-sm overflow-hidden mb-8">
        <div className="p-5 border-b border-border">
          <h3 className="text-sm font-bold tracking-tight text-text">Tickers in this Sector</h3>
          <p className="text-[10px] text-text-muted mt-0.5">List of stocks and ETFs categorized under {sector.name}</p>
        </div>
        
        {sectorSymbols.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-bg-subtle text-[10px] font-bold uppercase tracking-wider text-text-secondary border-b border-border">
                <tr>
                  <th className="px-5 py-3">Ticker</th>
                  <th className="px-5 py-3">Company Name</th>
                  <th className="px-5 py-3 text-right">Price</th>
                  <th className="px-5 py-3 text-right">Change</th>
                  <th className="px-5 py-3 text-right">Market Cap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs font-semibold">
                {sectorSymbols.map((sym) => {
                  const isGain = sym.changePercent >= 0
                  const capFormatted = sym.marketCap
                    ? (sym.marketCap >= 1e12
                        ? `$${(sym.marketCap / 1e12).toFixed(1)}T`
                        : `$${(sym.marketCap / 1e9).toFixed(1)}B`)
                    : 'N/A'

                  return (
                    <tr key={sym.id} className="hover:bg-bg-subtle transition-colors">
                      <td className="px-5 py-4">
                        <Link href={`/markets/${sym.ticker}`} className="text-accent hover:underline font-bold select-all">
                          {sym.ticker}
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-text-secondary truncate max-w-[200px]">
                        {sym.companyName}
                      </td>
                      <td className="px-5 py-4 text-right tabular-nums text-text">
                        ${sym.lastPrice.toFixed(2)}
                      </td>
                      <td className={`px-5 py-4 text-right tabular-nums ${isGain ? 'text-gain' : 'text-loss'}`}>
                        {isGain ? '+' : ''}{sym.changePercent.toFixed(2)}%
                      </td>
                      <td className="px-5 py-4 text-right tabular-nums text-text-secondary">
                        {capFormatted}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-text-muted">
            No symbols currently registered in this sector.
          </div>
        )}
      </section>

      {/* Sector-specific FAQs */}
      {sector.faq && sector.faq.length > 0 && (
        <section className="mb-8">
          <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary mb-4">
            Frequently Asked Questions
          </h3>
          <div className="space-y-4">
            {sector.faq.map((item: any, index: number) => (
              <div key={index} className="bg-bg-subtle border-thin rounded-card p-4">
                <h4 className="text-xs font-bold text-text mb-2">{item.question}</h4>
                <p className="text-xs text-text-secondary leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Compliance Disclosure */}
      <MarketDisclosure />

      {/* Related Guides / Comparisons */}
      {relatedGuides.length > 0 && (
        <div className="border-t border-border pt-8 mt-8">
          <h3 className="text-sm font-bold uppercase tracking-wider text-text mb-4">
            Related Learning Guides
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
        </div>
      )}
    </div>
  )
}
