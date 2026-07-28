'use client'

import React, { useState } from 'react'
import dynamic from 'next/dynamic'
import { generateForecast } from '@/utils/prediction'

// Dynamically load the inner chart component to prevent Next.js SSR hydration errors
const PriceChartInner = dynamic(() => import('./PriceChartInner'), {
  ssr: false,
  loading: () => <div className="w-full h-72 bg-bg-subtle rounded-card flex items-center justify-center animate-pulse text-xs text-text-muted">Loading chart data...</div>
})

type PricePoint = {
  date: string
  price: number
}

type PriceChartProps = {
  priceHistory: PricePoint[]
  ticker?: string
  previousClose?: number
}

export default function PriceChart({ priceHistory = [], ticker, previousClose }: PriceChartProps) {
  const [timeframe, setTimeframe] = useState<'1D' | '5D' | '1M' | '6M' | '1Y'>('1M')
  const [showForecast, setShowForecast] = useState(false)

  // Filter history based on selected timeframe
  let filteredData = [...priceHistory]
  if (timeframe === '1D') {
    filteredData = priceHistory.slice(-5)
  } else if (timeframe === '5D') {
    filteredData = priceHistory.slice(-10)
  } else if (timeframe === '1M') {
    filteredData = priceHistory.slice(-15)
  } else if (timeframe === '6M') {
    filteredData = priceHistory.slice(-25)
  } else if (timeframe === '1Y') {
    filteredData = priceHistory
  }

  // Determine if it is a gain overall in the selected timeframe
  const isGain = filteredData.length >= 2 
    ? filteredData[filteredData.length - 1].price >= filteredData[0].price
    : true

  // Create combined data for the chart
  const historyPrices = priceHistory.map((h) => h.price)
  const forecastPoints = generateForecast(historyPrices, 5)

  const chartData = filteredData.map((d) => ({
    date: d.date,
    price: d.price as number | undefined,
    predictedPrice: undefined as number | undefined,
    range: undefined as [number, number] | undefined,
    isForecast: false,
  }))

  if (showForecast && chartData.length > 0 && forecastPoints.length > 0) {
    // Connect the historical line to the prediction line at the boundary
    const lastHistoryItem = chartData[chartData.length - 1]
    lastHistoryItem.predictedPrice = lastHistoryItem.price
    lastHistoryItem.range = [lastHistoryItem.price!, lastHistoryItem.price!]

    forecastPoints.forEach((fp) => {
      chartData.push({
        date: fp.date,
        price: undefined, // undefined so the actual history line stops
        predictedPrice: fp.price,
        range: [fp.lower, fp.upper],
        isForecast: true,
      })
    })
  }

  const tabs = [
    { value: '1D', label: '1 Day' },
    { value: '5D', label: '5 Days' },
    { value: '1M', label: '1 Month' },
    { value: '6M', label: 'Ytd' },
    { value: '1Y', label: '1 Year' },
  ] as const

  return (
    <div className="bg-[#1a1a1a] border border-zinc-800 rounded-card p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Price History</h3>
          <span className="text-[10px] text-zinc-500 mt-0.5 block">Simulated historical quotes</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* AI Forecast Toggle Button */}
          <button
            onClick={() => setShowForecast(!showForecast)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
              showForecast
                ? 'bg-accent/20 border-accent text-accent shadow-sm'
                : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-600'
            }`}
          >
            <span>🔮</span>
            {showForecast ? 'Hide AI Forecast' : 'Show AI Forecast (5D)'}
          </button>

          <div className="flex items-center bg-[#202124] rounded-lg p-1 border border-zinc-800">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setTimeframe(tab.value)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-all-150 ${
                  timeframe === tab.value
                    ? 'bg-[#303134] text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <PriceChartInner data={chartData} isGain={isGain} showForecast={showForecast} previousClose={previousClose} />
    </div>
  )
}

