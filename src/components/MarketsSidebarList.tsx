'use client'

import React, { useState } from 'react'
import Link from 'next/link'

type SymbolSidebarItem = {
  ticker: string
  companyName: string
  lastPrice: number
  changePercent: number
}

type MarketsSidebarListProps = {
  symbols: SymbolSidebarItem[]
  activeTicker?: string
  variant?: 'light' | 'dark'
}

export default function MarketsSidebarList({ symbols, activeTicker, variant = 'light' }: MarketsSidebarListProps) {
  const [filterQuery, setFilterQuery] = useState('')

  const filteredSymbols = symbols.filter((s) => {
    const q = filterQuery.toLowerCase()
    return s.ticker.toLowerCase().includes(q) || s.companyName.toLowerCase().includes(q)
  })

  const isDark = variant === 'dark'

  return (
    <div className={`h-full flex flex-col border-r ${
      isDark ? 'bg-[#121212] border-zinc-800' : 'bg-white border-border'
    }`}>
      {/* Search Input for Tickers */}
      <div className={`p-4 border-b sticky top-0 z-10 ${
        isDark ? 'bg-[#121212] border-zinc-800' : 'bg-white border-border'
      }`}>
        <input
          type="text"
          placeholder="Filter tickers..."
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          className={`w-full px-3 py-2 text-xs rounded-lg border focus:outline-none focus:ring-1 focus:border-transparent transition-all ${
            isDark 
              ? 'bg-[#1a1a1a] text-white border-zinc-800 focus:ring-[#8ab4f8]' 
              : 'bg-bg-subtle text-text border-border focus:ring-accent'
          }`}
        />
      </div>

      {/* List of Tickers */}
      <div className={`flex-1 overflow-y-auto divide-y ${
        isDark ? 'divide-zinc-800' : 'divide-border'
      }`}>
        {filteredSymbols.length > 0 ? (
          filteredSymbols.map((s) => {
            const isActive = s.ticker === activeTicker
            const isGain = s.changePercent >= 0

            return (
              <Link
                key={s.ticker}
                href={`/markets/${s.ticker}`}
                className={`flex items-center justify-between p-4 transition-colors select-none ${
                  isActive 
                    ? isDark 
                      ? 'bg-[#1a1a1a] border-l-4 border-[#8ab4f8] text-[#8ab4f8]' 
                      : 'bg-accent-soft border-l-4 border-accent text-accent' 
                    : isDark 
                      ? 'hover:bg-zinc-900 text-zinc-300' 
                      : 'hover:bg-bg-subtle text-text-secondary'
                }`}
              >
                <div>
                  <span className={`text-xs font-bold block ${
                    isActive 
                      ? isDark 
                        ? 'text-[#8ab4f8]' 
                        : 'text-accent' 
                      : isDark 
                        ? 'text-white' 
                        : 'text-text'
                  }`}>
                    {s.ticker}
                  </span>
                  <span className={`text-[10px] truncate block max-w-[130px] ${
                    isDark ? 'text-zinc-500' : 'text-text-muted'
                  }`}>
                    {s.companyName}
                  </span>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-semibold tabular-nums block ${
                    isDark ? 'text-white' : 'text-text'
                  }`}>
                    ${s.lastPrice.toFixed(2)}
                  </span>
                  <span className={`text-[10px] font-bold tabular-nums ${
                    isGain 
                      ? isDark ? 'text-[#81c995]' : 'text-gain' 
                      : isDark ? 'text-[#f28b82]' : 'text-loss'
                  }`}>
                    {isGain ? '+' : ''}{s.changePercent.toFixed(2)}%
                  </span>
                </div>
              </Link>
            )
          })
        ) : (
          <div className={`p-8 text-center text-xs ${
            isDark ? 'text-zinc-500' : 'text-text-muted'
          }`}>
            No tickers match your filter.
          </div>
        )}
      </div>
    </div>
  )
}
