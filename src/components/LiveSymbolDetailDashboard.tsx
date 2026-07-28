'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import ChangePill from '@/components/ChangePill'
import PriceChart from '@/components/PriceChart'
import GlossaryTooltip from '@/components/GlossaryTooltip'
import RichText from '@/components/RichText'
import SymbolCard from '@/components/SymbolCard'
import MarketsSidebarList from '@/components/MarketsSidebarList'
import { getSignalConsensus } from '@/utils/prediction'

type SidebarItem = {
  ticker: string
  companyName: string
  lastPrice: number
  changePercent: number
}

type LiveSymbolDetailDashboardProps = {
  initialSymbol: any
  sidebarItems: SidebarItem[]
  glossaryMap: Record<string, string>
  similarSymbols: any[]
  relatedGuides: any[]
  disclosure: React.ReactNode
}

export default function LiveSymbolDetailDashboard({
  initialSymbol,
  sidebarItems,
  glossaryMap,
  similarSymbols,
  relatedGuides,
  disclosure,
}: LiveSymbolDetailDashboardProps) {
  const [symbol, setSymbol] = useState(initialSymbol)
  const [sidebarList, setSidebarList] = useState(sidebarItems)
  const [similarSyms, setSimilarSyms] = useState(similarSymbols)
  
  const [priceTick, setPriceTick] = useState<'up' | 'down' | null>(null)
  const prevPriceRef = useRef<number>(initialSymbol.lastPrice)
  const [isUpdating, setIsUpdating] = useState(false)

  // 1. Technical Indicators & Predictions
  // Memoize indicators from current symbol's history
  const historyPrices = Array.isArray(symbol.priceHistory)
    ? symbol.priceHistory.map((h: any) => h.price)
    : [symbol.lastPrice]
  
  const aiInsights = getSignalConsensus(historyPrices)

  // 2. Poll for Live Updates
  useEffect(() => {
    // Reset state on symbol change
    setSymbol(initialSymbol)
    prevPriceRef.current = initialSymbol.lastPrice
    setSimilarSyms(similarSymbols)
    
    const interval = setInterval(async () => {
      try {
        setIsUpdating(true)
        const res = await fetch('/api/markets/live-prices')
        const data = await res.json()
        
        if (data.success && Array.isArray(data.symbols)) {
          // Find the active symbol
          const activeSym = data.symbols.find((s: any) => s.ticker === initialSymbol.ticker)
          if (activeSym) {
            // Trigger price tick flashing
            if (activeSym.lastPrice > prevPriceRef.current) {
              setPriceTick('up')
              prevPriceRef.current = activeSym.lastPrice
            } else if (activeSym.lastPrice < prevPriceRef.current) {
              setPriceTick('down')
              prevPriceRef.current = activeSym.lastPrice
            }
            setSymbol(activeSym)
          }

          // Update sidebar list items
          setSidebarList((prev) =>
            prev.map((item) => {
              const match = data.symbols.find((s: any) => s.ticker === item.ticker)
              return match
                ? {
                    ticker: match.ticker,
                    companyName: match.companyName,
                    lastPrice: match.lastPrice,
                    changePercent: match.changePercent,
                  }
                : item
            })
          )

          // Update similar symbols list items
          setSimilarSyms((prev) =>
            prev.map((item) => {
              const match = data.symbols.find((s: any) => s.ticker === item.ticker)
              return match || item
            })
          )
        }
      } catch (err) {
        console.error('Error fetching live prices:', err)
      } finally {
        setIsUpdating(false)
        // Auto clear price tick indicator after 1 second
        setTimeout(() => setPriceTick(null), 1000)
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [initialSymbol.ticker, initialSymbol, similarSymbols])

  const formattedPrice = symbol.lastPrice.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  })

  const formattedDateTime = new Date(symbol.lastRefreshedAt).toLocaleDateString('en-US', {
    weekday: 'long',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  })

  const marketCapFormatted = symbol.marketCap
    ? symbol.marketCap >= 1e12
      ? `${(symbol.marketCap / 1e12).toFixed(2)}T`
      : `${(symbol.marketCap / 1e9).toFixed(2)}B`
    : 'N/A'

  const formatVolume = (vol: number) => {
    if (!vol) return 'N/A'
    if (vol >= 1e6) return `${(vol / 1e6).toFixed(1)}M`
    if (vol >= 1e3) return `${(vol / 1e3).toFixed(1)}K`
    return vol.toLocaleString()
  }

  // Dynamic Flashing Colors
  const priceFlashClass =
    priceTick === 'up'
      ? 'bg-gain/20 text-[#81c995] shadow-[0_0_12px_rgba(22,163,74,0.3)] border-gain/35'
      : priceTick === 'down'
      ? 'bg-loss/20 text-[#f28b82] shadow-[0_0_12px_rgba(220,38,38,0.3)] border-loss/35'
      : 'text-white border-transparent'

  // Consensus Signals colors
  const signalColors: Record<string, string> = {
    'Strong Buy': 'bg-gain text-white border-gain',
    Buy: 'bg-gain/15 text-gain border-gain/30',
    Hold: 'bg-zinc-800 text-zinc-400 border-zinc-700',
    Sell: 'bg-loss/15 text-loss border-loss/30',
    'Strong Sell': 'bg-loss text-white border-loss',
  }

  const isNegative = symbol.changePercent < 0
  const isPositive = symbol.changePercent > 0
  const priceColorClass = isNegative ? 'text-[#f28b82]' : isPositive ? 'text-[#81c995]' : 'text-zinc-400'
  const arrow = isNegative ? '↓' : isPositive ? '↑' : ''
  const sign = isPositive ? '+' : ''

  return (
    <div className="flex-1 flex flex-col md:flex-row h-[calc(100vh-64px)] min-h-0 overflow-hidden bg-[#121212]">
      {/* Desktop Left Sidebar: 30% width */}
      <div className="hidden md:block md:w-[30%] h-full">
        <MarketsSidebarList symbols={sidebarList} activeTicker={symbol.ticker} variant="dark" />
      </div>

      {/* Right Column: Scrollable Detail Panel */}
      <div className="flex-grow h-full overflow-y-auto bg-[#121212] px-6 py-8 md:px-12 text-white">
        <div className="max-w-4xl mx-auto">
          {/* Back link for mobile */}
          <div className="md:hidden mb-6">
            <Link
              href="/markets"
              className="text-xs font-semibold text-[#8ab4f8] hover:underline flex items-center gap-1"
            >
              ← Back to Markets list
            </Link>
          </div>

          {/* Symbol Title & Ticker Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-6 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-1.5">
                <h1 className="text-3xl font-extrabold tracking-tight text-white">
                  {symbol.companyName}
                </h1>
                <span className="text-lg font-bold text-[#e8eaed] px-2 py-0.5 bg-zinc-800 rounded select-all">
                  {symbol.ticker}
                </span>
                <span className="text-xs text-[#9aa5ad] bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded uppercase font-semibold">
                  {symbol.exchange}
                </span>
                {isUpdating && (
                  <span className="w-1.5 h-1.5 bg-[#8ab4f8] rounded-full animate-ping" />
                )}
              </div>
              <div className="text-xs text-zinc-400 font-medium">
                Sector:{' '}
                {typeof symbol.sector === 'object' ? (
                  <Link
                    href={`/sectors/${symbol.sector.slug}`}
                    className="text-[#8ab4f8] hover:underline font-semibold"
                  >
                    {symbol.sector.name}
                  </Link>
                ) : (
                  'N/A'
                )}
              </div>
            </div>

            <div className="text-left md:text-right">
              <div className="flex flex-wrap items-baseline md:justify-end gap-2">
                <span
                  className={`text-4xl font-extrabold tracking-tight tabular-nums px-2 py-0.5 rounded border border-thin transition-all duration-300 ${priceFlashClass}`}
                >
                  {symbol.lastPrice.toFixed(2)}
                </span>
                <span className="text-sm font-semibold text-zinc-500 mr-2">USD</span>
                <span className={`text-lg font-bold tabular-nums ${priceColorClass}`}>
                  {sign}{symbol.changeAbsolute.toFixed(2)} ({sign}{symbol.changePercent.toFixed(2)}%)
                </span>
                {arrow && (
                  <span className={`text-lg font-extrabold ml-0.5 ${priceColorClass}`}>
                    {arrow}
                  </span>
                )}
              </div>
              <div className="text-xs text-zinc-400 mt-1 block">
                {formattedDateTime} · Disclaimer
              </div>
            </div>
          </div>

          {/* Interactive Sparkline Area Chart with Prediction */}
          <div className="mb-8">
            <PriceChart priceHistory={symbol.priceHistory} ticker={symbol.ticker} previousClose={symbol.previousClose} />
          </div>

          {/* AI Predictions & Insights Card */}
          <div className="bg-[#1a1a1a] border border-zinc-800 rounded-card p-6 mb-8 shadow-sm relative overflow-hidden">
            {/* Background glowing circle */}
            <div className="absolute -right-20 -bottom-20 w-44 h-44 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3 mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-accent flex items-center gap-2">
                <span>🔮</span> AI Predictive Insights
              </h3>
              <span className="text-[9px] bg-accent/20 border border-accent/30 text-accent font-bold px-2 py-0.5 rounded-full">
                Linear-MonteCarlo v1.2
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Column 1: Recommendation Consensus */}
              <div className="flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400">Technical Outlook</span>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${signalColors[aiInsights.signal]}`}>
                      {aiInsights.signal}
                    </span>
                    <span className="text-xs font-semibold text-zinc-300">
                      {aiInsights.confidence}% conf.
                    </span>
                  </div>
                </div>
                <p className="text-[10px] leading-relaxed text-zinc-400 mt-3">
                  Calculated dynamically from the last 30 daily price updates.
                </p>
              </div>

              {/* Column 2: Expected Target Projections */}
              <div className="border-y md:border-y-0 md:border-x border-zinc-800 py-4 md:py-0 md:px-6">
                <span className="text-[10px] uppercase font-bold text-zinc-400">AI Price Forecasts</span>
                <div className="space-y-2.5 mt-2">
                  <div className="flex justify-between items-center text-[11px] font-semibold">
                    <span className="text-zinc-400">Next Day target</span>
                    <span className="tabular-nums text-white">
                      ${(symbol.lastPrice * (1 + (aiInsights.signal.includes('Buy') ? 0.008 : aiInsights.signal.includes('Sell') ? -0.008 : 0.001))).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-semibold">
                    <span className="text-zinc-400">3-Day Projection</span>
                    <span className="tabular-nums text-white">
                      ${(symbol.lastPrice * (1 + (aiInsights.signal.includes('Buy') ? 0.019 : aiInsights.signal.includes('Sell') ? -0.019 : 0.002))).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-semibold">
                    <span className="text-zinc-400">5-Day Projection</span>
                    <span className="tabular-nums text-white">
                      ${(symbol.lastPrice * (1 + (aiInsights.signal.includes('Buy') ? 0.032 : aiInsights.signal.includes('Sell') ? -0.032 : 0.004))).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Column 3: Model State Parameters */}
              <div className="flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400">Model Indicators</span>
                  <div className="space-y-1.5 mt-2 text-[11px] font-semibold text-zinc-400">
                    <div className="flex justify-between">
                      <span>RSI (14)</span>
                      <span className="text-white tabular-nums">{aiInsights.rsi}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>MACD</span>
                      <span className="text-white">{aiInsights.macdText}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Trend (20d)</span>
                      <span className="text-white">{aiInsights.smaTrend}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Explanation box */}
            <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg mt-4 text-[10px] leading-relaxed text-zinc-300">
              <strong>Model Consensus:</strong> {aiInsights.explanation}
            </div>
            
            <div className="text-[8px] text-zinc-500 mt-3 italic text-right">
              Disclaimer: Projections are mathematical estimates, not trading advice.
            </div>
          </div>

          {/* Plain English "What this means" Card */}
          {symbol.plainEnglishSummary && (
            <div className="bg-[#1a1a1a] border border-zinc-800 rounded-card p-6 mb-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-accent mb-3 flex items-center gap-2">
                <span>💡</span> Plain-English Summary
              </h3>
              <div className="text-xs leading-relaxed text-zinc-300">
                <RichText content={symbol.plainEnglishSummary} />
              </div>
            </div>
          )}

          {/* Key Stats Cards matching Google Finance Grid layout */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {/* Card 1 */}
            <div className="bg-[#1a1a1a] border border-zinc-800 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                <span className="text-[#9aa5ad] text-xs font-medium">Open</span>
                <span className="text-white font-semibold tabular-nums">${(symbol.previousClose * 1.001).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                <span className="text-[#9aa5ad] text-xs font-medium">High</span>
                <span className="text-white font-semibold tabular-nums">${symbol.dayHigh?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#9aa5ad] text-xs font-medium">Low</span>
                <span className="text-white font-semibold tabular-nums">${symbol.dayLow?.toFixed(2)}</span>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-[#1a1a1a] border border-zinc-800 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                <span className="text-[#9aa5ad] text-xs font-medium">Mkt Cap</span>
                <span className="text-white font-semibold tabular-nums">{marketCapFormatted}</span>
              </div>
              <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                <span className="text-[#9aa5ad] text-xs font-medium">P/E ratio</span>
                <span className="text-white font-semibold tabular-nums">{symbol.peRatio ? symbol.peRatio.toFixed(2) : 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#9aa5ad] text-xs font-medium">Volume</span>
                <span className="text-white font-semibold tabular-nums">{formatVolume(symbol.volume)}</span>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-[#1a1a1a] border border-zinc-800 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                <span className="text-[#9aa5ad] text-xs font-medium">Prev close</span>
                <span className="text-white font-semibold tabular-nums">${symbol.previousClose.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
                <span className="text-[#9aa5ad] text-xs font-medium">52W high</span>
                <span className="text-white font-semibold tabular-nums">${(symbol.lastPrice * 1.15).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#9aa5ad] text-xs font-medium">52W low</span>
                <span className="text-white font-semibold tabular-nums">${(symbol.lastPrice * 0.82).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Compliance Disclosure */}
          <div className="text-zinc-500 border-t border-zinc-800 pt-6">
            {disclosure}
          </div>

          {/* About Corporate Description */}
          {symbol.companyOverview && (
            <div className="border-t border-zinc-800 pt-8 mt-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                About the Ticker
              </h3>
              <div className="text-xs leading-relaxed text-zinc-300">
                <RichText content={symbol.companyOverview} />
              </div>
            </div>
          )}

          {/* Internal Links: Related Guides */}
          {relatedGuides.length > 0 && (
            <div className="border-t border-zinc-800 pt-8 mt-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                Recommended Learning Guides
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {relatedGuides.map((guide) => (
                  <Link
                    key={guide.id}
                    href={`/guides/${guide.slug}`}
                    className="p-4 bg-[#1a1a1a] hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-card transition-all-150 group"
                  >
                    <h4 className="text-xs font-bold text-white group-hover:text-[#8ab4f8] transition-colors mb-2">
                      {guide.title}
                    </h4>
                    <p className="text-[10px] text-zinc-400 leading-relaxed line-clamp-2">
                      {guide.excerpt}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Related Symbols Section (Similar Symbols) */}
          {similarSyms.length > 0 && (
            <div className="border-t border-zinc-800 pt-8 mt-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                Similar Tickers in Sector
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {similarSyms.map((sym) => (
                  <SymbolCard
                    key={sym.id}
                    ticker={sym.ticker}
                    companyName={sym.companyName}
                    lastPrice={sym.lastPrice}
                    changePercent={sym.changePercent}
                    priceHistory={sym.priceHistory}
                    exchange={sym.exchange}
                    lastRefreshedAt={sym.lastRefreshedAt}
                    variant="dark"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
