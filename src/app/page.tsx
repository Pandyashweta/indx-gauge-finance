import React from 'react'
import { getPayload } from 'payload'
import config from '@/payload.config'
import SearchInput from '@/components/SearchInput'
import FilterBar from '@/components/FilterBar'
import SymbolCard from '@/components/SymbolCard'
import Link from 'next/link'

type HomeProps = {
  searchParams: Promise<{
    q?: string
    sector?: string
    exchange?: string
    cap?: string
  }>
}

export default async function Home({ searchParams }: HomeProps) {
  const payload = await getPayload({ config })
  const params = await searchParams

  const q = params.q || ''
  const sector = params.sector || ''
  const exchange = params.exchange || ''
  const cap = params.cap || ''

  // 1. Fetch sectors for filter & browse bar
  const sectorsRes = await payload.find({
    collection: 'sectors',
    limit: 100,
    sort: 'name',
  })
  const sectors = sectorsRes.docs

  // 2. Fetch top movers (gainers/losers)
  const topGainersRes = await payload.find({
    collection: 'symbols',
    sort: '-changePercent',
    limit: 5,
  })
  const topLosersRes = await payload.find({
    collection: 'symbols',
    sort: 'changePercent',
    limit: 5,
  })

  // 3. Build query for main grid
  const whereQuery: any = {}
  if (q) {
    whereQuery.or = [
      { ticker: { like: q } },
      { companyName: { like: q } },
    ]
  }
  if (sector) {
    whereQuery.sector = { equals: sector }
  }
  if (exchange) {
    whereQuery.exchange = { equals: exchange }
  }
  if (cap) {
    if (cap === 'large') {
      whereQuery.marketCap = { greater_than_or_equal: 100000000000 }
    } else if (cap === 'mid') {
      whereQuery.and = [
        { marketCap: { greater_than_or_equal: 10000000000 } },
        { marketCap: { less_than: 100000000000 } },
      ]
    } else if (cap === 'small') {
      whereQuery.marketCap = { less_than: 10000000000 }
    }
  }

  // Fetch filtered symbols
  const symbolsRes = await payload.find({
    collection: 'symbols',
    where: whereQuery,
    limit: 20,
    sort: 'ticker',
  })
  const symbols = symbolsRes.docs

  return (
    <div className="flex-1 w-full pb-16">
      {/* FAQ Page JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'Why is the market data delayed?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'We focus entirely on education rather than active trading. By delaying data by approximately 15 minutes, we provide structural context for learning and analysis without exposing users to the pressure or cost of real-time trading systems.',
                },
              },
              {
                '@type': 'Question',
                name: 'Can I buy or sell stocks on GAUGE.?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'No. GAUGE. is purely an educational reference site. We do not support order placement, wallet integrations, or brokerage connections.',
                },
              },
            ],
          }),
        }}
      />

      {/* 1. Hero Section */}
      <section className="bg-bg-subtle border-b border-border py-16 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-text mb-4">
            Understand the market <span className="text-accent">without the noise</span>
          </h1>
          <p className="text-sm md:text-base text-text-secondary max-w-xl mx-auto mb-8 leading-relaxed">
            GAUGE. simplifies stock and ETF analysis. No trading, no complex wallets — just plain-English breakdowns, charts, and financial education.
          </p>

          <SearchInput />
          <p className="text-xs text-text-muted mt-3 font-medium">
            ⚠️ Prices are delayed by ~15 minutes · For educational reference only
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Listing Section (2 columns on large screen) */}
        <div className="lg:col-span-2">
          {/* Section: Sector Strip */}
          <div className="mb-8">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary mb-3">
              Browse by Sector
            </h3>
            <div className="flex flex-wrap gap-2">
              {sectors.map((s) => (
                <Link
                  key={s.id}
                  href={`/sectors/${s.slug}`}
                  className="px-3.5 py-1.5 bg-bg-subtle hover:bg-accent-soft border-thin hover:border-accent text-xs font-medium text-text-secondary hover:text-accent rounded-full transition-all-150"
                >
                  {s.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Section: Filters */}
          <div className="flex items-center justify-between border-t border-border pt-4">
            <h2 className="text-xl font-bold tracking-tight text-text">
              Markets Directory
            </h2>
            <span className="text-xs font-medium text-text-muted">
              Showing {symbols.length} tickers
            </span>
          </div>
          <FilterBar sectors={sectors.map(s => ({ id: String(s.id), name: String(s.name), slug: String(s.slug) }))} />

          {/* Section: Symbol Grid */}
          {symbols.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {symbols.map((symbol) => (
                <SymbolCard
                  key={symbol.id}
                  ticker={symbol.ticker}
                  companyName={symbol.companyName}
                  lastPrice={symbol.lastPrice}
                  changePercent={symbol.changePercent}
                  priceHistory={symbol.priceHistory}
                  exchange={symbol.exchange}
                  lastRefreshedAt={symbol.lastRefreshedAt}
                />
              ))}
            </div>
          ) : (
            <div className="bg-bg-subtle border-thin rounded-card p-12 text-center my-6">
              <span className="text-4xl block mb-2">🔍</span>
              <h4 className="text-sm font-bold text-text mb-1">No Tickers Found</h4>
              <p className="text-xs text-text-secondary max-w-sm mx-auto">
                We couldn't find any stocks or ETFs matching your active search filters. Try clearing your filters or typing another ticker.
              </p>
            </div>
          )}
        </div>

        {/* Sidebar: Trending Movers (1 column) */}
        <div className="space-y-8">
          {/* Top Gainers */}
          <div className="bg-white border-thin rounded-card p-5 shadow-sm">
            <div className="flex items-center gap-2 border-b border-border pb-3 mb-4">
              <span className="text-gain font-semibold">📈</span>
              <h3 className="text-sm font-bold tracking-tight text-text">Top Gainers</h3>
              <span className="text-[10px] text-text-muted ml-auto font-medium">Delayed</span>
            </div>
            <div className="divide-y divide-border">
              {topGainersRes.docs.map((g) => (
                <Link
                  key={g.id}
                  href={`/markets/${g.ticker}`}
                  className="flex items-center justify-between py-2.5 hover:bg-bg-subtle px-1 rounded transition-colors group"
                >
                  <div>
                    <span className="text-xs font-bold text-text group-hover:text-accent select-all">
                      {g.ticker}
                    </span>
                    <span className="text-[10px] text-text-secondary block font-medium">
                      {g.companyName}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold tabular-nums block text-text">
                      ${g.lastPrice.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-gain font-bold tabular-nums">
                      +{g.changePercent.toFixed(2)}%
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Top Losers */}
          <div className="bg-white border-thin rounded-card p-5 shadow-sm">
            <div className="flex items-center gap-2 border-b border-border pb-3 mb-4">
              <span className="text-loss font-semibold">📉</span>
              <h3 className="text-sm font-bold tracking-tight text-text">Top Losers</h3>
              <span className="text-[10px] text-text-muted ml-auto font-medium">Delayed</span>
            </div>
            <div className="divide-y divide-border">
              {topLosersRes.docs.map((l) => (
                <Link
                  key={l.id}
                  href={`/markets/${l.ticker}`}
                  className="flex items-center justify-between py-2.5 hover:bg-bg-subtle px-1 rounded transition-colors group"
                >
                  <div>
                    <span className="text-xs font-bold text-text group-hover:text-accent select-all">
                      {l.ticker}
                    </span>
                    <span className="text-[10px] text-text-secondary block font-medium">
                      {l.companyName}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold tabular-nums block text-text">
                      ${l.lastPrice.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-loss font-bold tabular-nums">
                      {l.changePercent.toFixed(2)}%
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SEO & FAQ Block */}
      <section className="max-w-4xl mx-auto px-6 mt-16 pt-12 border-t border-border">
        <h2 className="text-xl font-bold tracking-tight text-text mb-4">
          Learn How Market Pricing Works
        </h2>
        <p className="text-xs text-text-secondary leading-relaxed mb-8">
          This educational website is designed to demystify financial indexes, stocks, ETFs, and market terminology. Financial indices represent portfolios of investment holdings (e.g. technology, health, industrials) compiled to evaluate sector growth. When pricing indexes fluctuate, it is a reflection of aggregate changes in corporate evaluations, driven by interest rates, reports, and buyer volume. GAUGE. provides transparent, delayed metrics to explain these indicators clearly without facilitating any trading execution or financial brokerage services.
        </p>

        {/* FAQ Accordion */}
        <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary mb-4">
          Frequently Asked Questions
        </h3>
        <div className="space-y-4">
          <div className="bg-bg-subtle border-thin rounded-card p-4">
            <h4 className="text-xs font-bold text-text mb-2">
              Why is the market data delayed?
            </h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              We focus entirely on education rather than active trading. By delaying data by approximately 15 minutes, we provide structural context for learning and analysis without exposing users to the pressure or cost of real-time trading systems.
            </p>
          </div>

          <div className="bg-bg-subtle border-thin rounded-card p-4">
            <h4 className="text-xs font-bold text-text mb-2">
              Can I buy or sell stocks on GAUGE.?
            </h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              No. GAUGE. is purely an educational reference site. We do not support order placement, wallet integrations, or brokerage connections.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
