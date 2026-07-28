import React from 'react'
import Link from 'next/link'
import ChangePill from './ChangePill'

type PricePoint = {
  date: string
  price: number
}

type SymbolCardProps = {
  ticker: string
  companyName: string
  lastPrice: number
  changePercent: number
  priceHistory?: PricePoint[]
  exchange?: string
  lastRefreshedAt: string
  variant?: 'light' | 'dark'
}

function Sparkline({ history, isGain, isDark }: { history: PricePoint[]; isGain: boolean; isDark: boolean }) {
  if (!history || history.length < 2) return <div className="w-[100px] h-[30px] bg-bg-subtle rounded animate-pulse" />
  
  const prices = history.map((h) => h.price)
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const range = max - min === 0 ? 1 : max - min

  const width = 100
  const height = 30
  const points = prices
    .map((price, i) => {
      const x = (i / (prices.length - 1)) * width
      // Keep SVG coordinate system in mind: 0 is top, height is bottom
      const y = height - ((price - min) / range) * height
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  const strokeColor = isGain 
    ? isDark ? '#81c995' : 'var(--color-gain)'
    : isDark ? '#f28b82' : 'var(--color-loss)'

  return (
    <svg width={width} height={height} className="overflow-visible select-none">
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  )
}

export default function SymbolCard({
  ticker,
  companyName,
  lastPrice,
  changePercent,
  priceHistory = [],
  exchange,
  lastRefreshedAt,
  variant = 'light',
}: SymbolCardProps) {
  const formattedPrice = lastPrice.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  const timestamp = new Date(lastRefreshedAt).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })

  const isDark = variant === 'dark'
  const isGain = changePercent >= 0

  return (
    <Link
      href={`/markets/${ticker}`}
      className={`block p-5 rounded-card transition-all-150 shadow-sm ${
        isDark 
          ? 'bg-[#1a1a1a] hover:bg-[#222222] border border-zinc-800 hover:border-zinc-700 text-white' 
          : 'bg-white border-thin hover:border-accent hover:shadow-md text-zinc-900 group'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className={`text-lg font-bold tracking-tight select-all ${
              isDark ? 'text-white' : 'text-text group-hover:text-accent transition-colors'
            }`}>
              {ticker}
            </span>
            {exchange && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase ${
                isDark ? 'bg-zinc-850 text-zinc-400' : 'bg-bg-subtle text-text-secondary'
              }`}>
                {exchange}
              </span>
            )}
          </div>
          <span className={`text-xs font-medium block truncate max-w-[160px] md:max-w-[200px] ${
            isDark ? 'text-zinc-400' : 'text-text-secondary'
          }`}>
            {companyName}
          </span>
        </div>
        <ChangePill changePercent={changePercent} />
      </div>

      <div className="flex items-end justify-between">
        <div>
          <span className={`text-xl font-bold tracking-tight tabular-nums block ${
            isDark ? 'text-white' : 'text-text'
          }`}>
            {formattedPrice}
          </span>
          <span className={`text-[9px] font-medium block mt-1 ${
            isDark ? 'text-zinc-500' : 'text-text-muted'
          }`}>
            Delayed quote · {timestamp}
          </span>
        </div>
        
        {/* SVG Sparkline */}
        <div className="pr-1">
          <Sparkline history={priceHistory} isGain={isGain} isDark={isDark} />
        </div>
      </div>
    </Link>
  )
}
