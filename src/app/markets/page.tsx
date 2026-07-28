import React from 'react'
import { getPayload } from 'payload'
import config from '@/payload.config'
import MarketsSidebarList from '@/components/MarketsSidebarList'
import SymbolCard from '@/components/SymbolCard'

export const revalidate = 300 // Revalidate symbol pages every 5 minutes matching cadence

export default async function MarketsPage() {
  const payload = await getPayload({ config })

  // Fetch all symbols
  const symbolsRes = await payload.find({
    collection: 'symbols',
    limit: 100,
    sort: 'ticker',
  })
  const symbols = symbolsRes.docs

  const sidebarItems = symbols.map((s) => ({
    ticker: s.ticker,
    companyName: s.companyName,
    lastPrice: s.lastPrice,
    changePercent: s.changePercent,
  }))

  return (
    <div className="flex-1 flex flex-col md:flex-row h-[calc(100vh-64px)] min-h-0 overflow-hidden">
      {/* Desktop Left Sidebar: 30% width */}
      <div className="hidden md:block md:w-[30%] h-full">
        <MarketsSidebarList symbols={sidebarItems} />
      </div>

      {/* Right Area: Dynamic layout based on screen size */}
      <div className="flex-grow h-full overflow-y-auto">
        {/* Mobile Listing: Full page on mobile, hidden on desktop */}
        <div className="md:hidden w-full px-6 py-8">
          <h1 className="text-2xl font-bold tracking-tight mb-2">Markets Directory</h1>
          <p className="text-xs text-text-secondary mb-6 leading-relaxed">
            Select a stock or ETF ticker below to view its delayed price history, key indicators, and beginner-friendly glossary tooltips.
          </p>
          <div className="grid grid-cols-1 gap-4">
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
        </div>

        {/* Desktop Placeholder: Hidden on mobile, flex centered on desktop */}
        <div className="hidden md:flex w-full h-full flex-col items-center justify-center p-12 bg-bg-subtle text-center">
          <span className="text-5xl block mb-4">📊</span>
          <h2 className="text-lg font-bold text-text mb-2">Select a Ticker Symbol</h2>
          <p className="text-xs text-text-secondary max-w-sm mx-auto leading-relaxed">
            Choose a stock or ETF from the left sidebar to view its historical charting, key stats, sector context, and plain-English educational overlays.
          </p>
        </div>
      </div>
    </div>
  )
}
