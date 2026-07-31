'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { LineChart, Line, ResponsiveContainer } from 'recharts'
import { Search, Plus, X, BarChart3, Info } from 'lucide-react'
import ChangePill from '@/components/ChangePill'

interface StockData {
  symbol: string
  companyName: string
  price: number
  changeAbsolute: number
  changePercent: number
  marketCap: number
  peRatio: number
  dividendYield: number
  sparkline: number[]
}

const QUICK_SUGGESTIONS = ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'SPY', 'QQQ']

export default function StockCompare() {
  const [mounted, setMounted] = useState(false)
  const [query, setQuery] = useState('')
  const [comparedSymbols, setComparedSymbols] = useState<string[]>(['AAPL', 'MSFT'])
  const [stocksData, setStocksData] = useState<StockData[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Fetch stock data whenever symbols change
  useEffect(() => {
    const fetchStockData = async () => {
      if (comparedSymbols.length === 0) {
        setStocksData([])
        return
      }
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/stock-data?symbols=${comparedSymbols.join(',')}`)
        const json = await res.json()
        if (json.success && Array.isArray(json.data)) {
          setStocksData(json.data)
        } else {
          setError(json.error || 'Failed to retrieve market data.')
        }
      } catch (err) {
        setError('Network error: Failed to connect to server.')
      } finally {
        setLoading(false)
      }
    }

    fetchStockData()
  }, [comparedSymbols])

  const handleAddSymbol = (sym: string) => {
    const cleanSym = sym.trim().toUpperCase()
    if (!cleanSym) return

    if (comparedSymbols.includes(cleanSym)) {
      setError(`Symbol "${cleanSym}" is already in comparison.`)
      return
    }

    if (comparedSymbols.length >= 4) {
      setError('You can compare a maximum of 4 symbols side by side.')
      return
    }

    setComparedSymbols([...comparedSymbols, cleanSym])
    setQuery('')
    setError(null)
  }

  const handleRemoveSymbol = (sym: string) => {
    setComparedSymbols(comparedSymbols.filter((s) => s !== sym))
    setError(null)
  }

  // Format Large Cap numbers (e.g. $2.85T or $45.2B)
  const formatMarketCap = (num: number) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`
    if (num >= 1e9) return `$${(num / 1e9).toFixed(1)}B`
    if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`
    return `$${num.toLocaleString()}`
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 flex-1 w-full space-y-8">
      {/* Title */}
      <div className="border-b border-border pb-6">
        <span className="text-[9px] uppercase tracking-widest font-black text-accent bg-accent-soft px-3 py-1 rounded-full border border-accent/15">
          Market Intelligence
        </span>
        <h1 className="text-3xl font-black text-text mt-3">Stock Compare</h1>
        <p className="text-xs text-text-secondary mt-1">Search and compare delayed pricing, multiples, and trends for up to 4 stocks or ETFs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* CONTROLS (Left side on desktop) */}
        <div className="lg:col-span-1 bg-white border-thin rounded-2xl p-6 shadow-sm space-y-6 h-fit">
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-text flex items-center gap-1.5 pb-3 border-b border-border">
              <Search className="w-4 h-4 text-accent" />
              Add Stock / ETF
            </h2>

            {/* Input Search Box */}
            <div className="relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSymbol(query)}
                placeholder="Enter ticker (e.g. TSLA, SPY)..."
                className="w-full pl-4 pr-10 py-2 bg-bg-subtle border border-border focus:border-accent focus:bg-white focus:outline-none rounded-xl text-xs text-text transition-all uppercase placeholder:normal-case font-semibold"
              />
              <button
                onClick={() => handleAddSymbol(query)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-accent hover:text-accent-hover"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            {/* Quick Suggestions */}
            <div className="space-y-1.5 pt-2">
              <span className="text-[10px] uppercase font-bold text-text-muted">Quick Add Ticker</span>
              <div className="flex gap-1.5 flex-wrap">
                {QUICK_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    disabled={comparedSymbols.includes(s) || comparedSymbols.length >= 4}
                    onClick={() => handleAddSymbol(s)}
                    className="px-2.5 py-1 bg-bg-subtle hover:bg-accent-soft border-thin hover:border-accent disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-[10px] font-bold text-text-secondary hover:text-accent transition-all"
                  >
                    +{s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* List of currently compared symbols */}
          {comparedSymbols.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-border">
              <span className="text-[10px] uppercase font-bold text-text-muted">Comparing ({comparedSymbols.length}/4)</span>
              <div className="flex flex-col gap-2">
                {comparedSymbols.map((sym) => {
                  const stock = stocksData.find((s) => s.symbol === sym)
                  return (
                    <div
                      key={sym}
                      className="flex justify-between items-center px-3 py-2 bg-bg-subtle/50 border border-border rounded-xl font-semibold"
                    >
                      <div className="text-xs">
                        <span className="text-text font-bold">{sym}</span>
                        {stock && <span className="text-text-muted text-[10px] ml-2 font-medium truncate max-w-[120px] inline-block align-middle">{stock.companyName}</span>}
                      </div>
                      <button
                        onClick={() => handleRemoveSymbol(sym)}
                        className="text-text-muted hover:text-loss transition-colors p-0.5 hover:bg-white rounded border border-transparent hover:border-border"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-[10px] font-bold rounded-xl flex items-start gap-2">
              <X className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* COMPARISON TABLE (Right side on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          {comparedSymbols.length > 0 ? (
            <div className="bg-white border-thin rounded-2xl p-6 shadow-sm overflow-hidden space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text flex items-center gap-1.5 border-b border-border pb-3">
                <BarChart3 className="w-4 h-4 text-accent" />
                Comparison Dashboard
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[500px]">
                  <thead>
                    <tr className="border-b border-border font-bold text-text-secondary text-[10px] uppercase">
                      <th className="py-3 pr-2">Company / Ticker</th>
                      <th className="py-3 text-right">Price</th>
                      <th className="py-3 text-right">Day Change</th>
                      <th className="py-3 text-right">Market Cap</th>
                      <th className="py-3 text-right">P/E Ratio</th>
                      <th className="py-3 text-right">Div Yield</th>
                      <th className="py-3 text-center w-28">30-day Trend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 font-semibold text-text-secondary tabular-nums">
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-text-muted font-medium text-xs">
                          Retrieving fresh market data...
                        </td>
                      </tr>
                    ) : stocksData.length > 0 ? (
                      stocksData.map((stock) => (
                        <tr key={stock.symbol} className="hover:bg-bg-subtle/50 transition-colors">
                          <td className="py-3 pr-2">
                            <div className="font-bold text-text">{stock.symbol}</div>
                            <div className="text-[10px] text-text-muted font-medium max-w-[140px] truncate">{stock.companyName}</div>
                          </td>
                          <td className="py-3 text-right text-text font-bold">
                            ${stock.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex justify-end">
                              <ChangePill changePercent={stock.changePercent} />
                            </div>
                          </td>
                          <td className="py-3 text-right text-text font-bold">
                            {formatMarketCap(stock.marketCap)}
                          </td>
                          <td className="py-3 text-right">
                            {stock.peRatio || 'N/A'}
                          </td>
                          <td className="py-3 text-right">
                            {stock.dividendYield ? `${stock.dividendYield}%` : '0.00%'}
                          </td>
                          <td className="py-3 text-center align-middle">
                            <div className="h-8 w-24 mx-auto">
                              {mounted && stock.sparkline && (
                                <ResponsiveContainer width="100%" height="100%">
                                  <LineChart data={stock.sparkline.map((val, idx) => ({ idx, val }))}>
                                    <Line
                                      type="monotone"
                                      dataKey="val"
                                      stroke={stock.changePercent >= 0 ? '#16a34a' : '#dc2626'}
                                      strokeWidth={1.5}
                                      dot={false}
                                    />
                                  </LineChart>
                                </ResponsiveContainer>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-text-muted font-medium text-xs">
                          No stocks loaded. Add a ticker from the side controls to compare.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-bg-subtle border-thin rounded-2xl p-12 text-center max-w-xl mx-auto space-y-4">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                <BarChart3 className="w-6 h-6 text-text-muted" />
              </div>
              <h3 className="text-sm font-bold text-text">Compare Stock Tickers Side by Side</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Add stock symbols (e.g. AAPL, TSLA, SPY) using the controls to see key pricing, metrics, and price trajectories compared.
              </p>
            </div>
          )}

          {/* Market Disclosure callout */}
          <div className="bg-bg-subtle border-thin rounded-2xl p-5 flex gap-4 items-start">
            <Info className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-text uppercase tracking-wider">Delayed Market Data</h4>
              <p className="text-xs text-text-secondary leading-relaxed font-semibold">
                Prices are delayed by approximately 15 minutes and shown for educational and reference purposes only. 
                They do not constitute a recommendation to buy or sell. 
                Market data is provided via Finnhub.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
