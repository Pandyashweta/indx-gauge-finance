import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import LucideIcon from '@/components/LucideIcon'

export const revalidate = 300

type SectorPerformance = {
  id: string
  name: string
  slug: string
  icon: string
  descriptionText: string
  todayChange: number
  weekChange: number
  topSymbolTicker: string
  topSymbolChange: number
  priceHistory: { date: string; price: number }[]
}

function MiniSparkline({ history }: { history: { price: number }[] }) {
  if (!history || history.length < 2) return <div className="w-[80px] h-[20px] bg-bg-subtle rounded" />
  
  const prices = history.map((h) => h.price)
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const range = max - min === 0 ? 1 : max - min

  const width = 80
  const height = 20
  const points = prices
    .map((price, i) => {
      const x = (i / (prices.length - 1)) * width
      const y = height - ((price - min) / range) * height
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  const isGain = prices[prices.length - 1] >= prices[0]

  return (
    <svg width={width} height={height} className="overflow-visible select-none">
      <polyline
        fill="none"
        stroke={isGain ? 'var(--color-gain)' : 'var(--color-loss)'}
        strokeWidth="1.5"
        points={points}
      />
    </svg>
  )
}

export default async function SectorsPage() {
  const payload = await getPayload({ config })

  // 1. Fetch sectors and symbols
  const sectorsRes = await payload.find({
    collection: 'sectors',
    limit: 100,
  })
  const sectors = sectorsRes.docs

  const symbolsRes = await payload.find({
    collection: 'symbols',
    limit: 100,
  })
  const symbols = symbolsRes.docs

  // 2. Compute performance metrics per sector
  const performanceList: SectorPerformance[] = sectors.map((sector) => {
    // Filter symbols belonging to this sector
    const sectorSymbols = symbols.filter((s) => {
      const sSectorId = typeof s.sector === 'object' ? s.sector.id : s.sector
      return sSectorId === sector.id
    })

    let todayChange = 0
    let weekChange = 0
    let topSymbolTicker = 'N/A'
    let topSymbolChange = -999
    
    // Average daily price history over 30 points
    const historyPointsMap: Record<string, number[]> = {}
    const datesList: string[] = []

    if (sectorSymbols.length > 0) {
      // Today's average change
      const todayChanges = sectorSymbols.map((s) => s.changePercent)
      todayChange = todayChanges.reduce((a, b) => a + b, 0) / todayChanges.length

      // Top performing symbol in sector
      sectorSymbols.forEach((s) => {
        if (s.changePercent > topSymbolChange) {
          topSymbolChange = s.changePercent
          topSymbolTicker = s.ticker
        }

        // Parse price history to compute weekly change & sparkline
        if (Array.isArray(s.priceHistory)) {
          s.priceHistory.forEach((h: any) => {
            if (!historyPointsMap[h.date]) {
              historyPointsMap[h.date] = []
              datesList.push(h.date)
            }
            historyPointsMap[h.date].push(h.price)
          })
        }
      })

      // Sort dates
      datesList.sort()

      // Calculate weekly average change
      const weekChanges = sectorSymbols.map((s) => {
        if (Array.isArray(s.priceHistory) && s.priceHistory.length >= 7) {
          const prices = s.priceHistory.map((h: any) => h.price)
          const todayPrice = prices[prices.length - 1]
          const weekAgoPrice = prices[prices.length - 7]
          return ((todayPrice - weekAgoPrice) / weekAgoPrice) * 100
        }
        return s.changePercent
      })
      weekChange = weekChanges.reduce((a, b) => a + b, 0) / weekChanges.length
    }

    // Build sector index price history
    const datesListSorted = datesList.sort()
    const sectorHistory = datesListSorted.map((date) => {
      const prices = historyPointsMap[date]
      const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length
      return { date, price: avgPrice }
    })

    // Extract raw text description from Lexical node
    let descriptionText = ''
    try {
      if (sector.description && (sector.description as any).root) {
        descriptionText = (sector.description as any).root.children[0]?.children[0]?.text || ''
      }
    } catch {
      descriptionText = 'Explore key stats and stocks within this market sector.'
    }

    return {
      id: String(sector.id),
      name: String(sector.name),
      slug: String(sector.slug),
      icon: String(sector.icon),
      descriptionText: descriptionText || 'Explore key stats and stocks within this market sector.',
      todayChange: parseFloat(todayChange.toFixed(2)),
      weekChange: parseFloat(weekChange.toFixed(2)),
      topSymbolTicker,
      topSymbolChange: parseFloat(topSymbolChange.toFixed(2)),
      priceHistory: sectorHistory,
    }
  })

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 flex-1 w-full">
      <div className="mb-10 text-center md:text-left">
        <h1 className="text-3xl font-extrabold tracking-tight text-text mb-3">
          Market Sectors Directory
        </h1>
        <p className="text-sm text-text-secondary max-w-2xl leading-relaxed">
          The stock market is grouped into 11 major sectors representing different areas of the economy. Compare their aggregate delayed performance and learn how they move.
        </p>
      </div>


      {/* 2. Sector Explanatory Cards Grid */}
      <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary mb-6">
        Sector Profiles
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {performanceList.map((perf) => {
          const isGain = perf.todayChange >= 0

          return (
            <div
              key={perf.id}
              className="bg-white border-thin hover:border-accent rounded-card p-5 shadow-sm transition-all-150 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="p-2 bg-accent-soft text-accent rounded-lg">
                      <LucideIcon name={perf.icon} size={16} />
                    </span>
                    <h4 className="font-bold text-text group-hover:text-accent transition-colors">
                      {perf.name}
                    </h4>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                      isGain ? 'bg-gain/10 text-gain' : 'bg-loss/10 text-loss'
                    }`}
                  >
                    {isGain ? '▲' : '▼'} {isGain ? '+' : ''}{perf.todayChange.toFixed(1)}%
                  </span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed line-clamp-3 mb-6">
                  {perf.descriptionText}
                </p>
              </div>

              <div className="flex items-end justify-between border-t border-border pt-4 mt-auto">
                <MiniSparkline history={perf.priceHistory} />
                <Link
                  href={`/sectors/${perf.slug}`}
                  className="text-xs font-bold text-accent hover:text-accent-hover hover:underline transition-colors"
                >
                  View Sector →
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
