import React from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
  ReferenceDot,
  Label,
} from 'recharts'

type PriceChartInnerProps = {
  data: any[]
  isGain: boolean
  showForecast?: boolean
  previousClose?: number
}

export default function PriceChartInner({ data, isGain, showForecast = false, previousClose }: PriceChartInnerProps) {
  // Extract all valid prices (history and forecast range) to determine boundaries
  const prices = data.flatMap((d) => [
    d.price,
    d.predictedPrice,
    d.range?.[0],
    d.range?.[1]
  ]).filter((p) => typeof p === 'number' && !isNaN(p))

  const minPrice = Math.min(...prices)
  const maxPrice = Math.max(...prices)
  const pad = (maxPrice - minPrice) * 0.05 || 1
  const domainMin = Math.max(0, parseFloat((minPrice - pad).toFixed(2)))
  const domainMax = parseFloat((maxPrice + pad).toFixed(2))

  // Exact Google Finance dark mode colors: green is #81c995, red is #f28b82
  const strokeColor = isGain ? '#81c995' : '#f28b82'

  const formatXAxis = (tickItem: string) => {
    try {
      const date = new Date(tickItem)
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    } catch {
      return tickItem
    }
  }

  const formatTooltip = (value: any, name: any) => {
    if (name === 'range') {
      const [low, high] = value
      return [
        `$${low.toFixed(2)} - $${high.toFixed(2)}`,
        'AI Confidence Range'
      ]
    }

    const num = Number(value || 0)
    const formatted = num.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    })

    if (name === 'price') return [formatted, 'Price']
    if (name === 'predictedPrice') return [formatted, 'AI Projected Price']
    return [formatted, name]
  }

  const lastPoint = data.filter((d) => d.price !== undefined).slice(-1)[0]

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 15, right: 15, left: -20, bottom: 5 }}>
          <defs>
            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={strokeColor} stopOpacity={0.15} />
              <stop offset="95%" stopColor={strokeColor} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#2c2c2c" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatXAxis}
            tick={{ fill: '#80868b', fontSize: 10 }}
            axisLine={{ stroke: '#3c4043' }}
            tickLine={{ stroke: '#3c4043' }}
          />
          <YAxis
            domain={[domainMin, domainMax]}
            tick={{ fill: '#80868b', fontSize: 10 }}
            axisLine={{ stroke: '#3c4043' }}
            tickLine={{ stroke: '#3c4043' }}
            orientation="left"
          />
          <Tooltip
            contentStyle={{
              background: '#202124',
              border: '1px solid #3c4043',
              borderRadius: '8px',
              fontSize: '11px',
              color: '#ffffff',
              fontFamily: 'var(--font-sans)',
            }}
            itemStyle={{ color: '#ffffff' }}
            labelStyle={{ color: '#80868b' }}
            formatter={formatTooltip}
            labelFormatter={(label: any) => {
              try {
                const labelStr = String(label)
                const date = new Date(labelStr)
                if (isNaN(date.getTime())) return labelStr
                return date.toLocaleDateString('en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })
              } catch {
                return String(label)
              }
            }}
          />
          
          {/* Previous Close Reference Line */}
          {previousClose !== undefined && (
            <ReferenceLine
              y={previousClose}
              stroke="#5f6368"
              strokeDasharray="3 3"
              strokeWidth={1}
            >
              <Label
                value={`Prev close ${previousClose.toFixed(2)}`}
                position="insideTopRight"
                offset={8}
                fill="#80868b"
                style={{ fontSize: '10px', fill: '#80868b', fontFamily: 'var(--font-sans)' }}
              />
            </ReferenceLine>
          )}

          {/* Main historical line area */}
          <Area
            type="monotone"
            dataKey="price"
            stroke={strokeColor}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#chartGrad)"
            activeDot={{ r: 6 }}
          />

          {/* AI Confidence Band Area */}
          {showForecast && (
            <Area
              type="monotone"
              dataKey="range"
              stroke="none"
              fill="var(--color-accent)"
              fillOpacity={0.08}
            />
          )}

          {/* AI Forecast dashed line */}
          {showForecast && (
            <Area
              type="monotone"
              dataKey="predictedPrice"
              stroke="var(--color-accent)"
              strokeWidth={2}
              strokeDasharray="4 4"
              fill="none"
              activeDot={{ r: 6 }}
            />
          )}

          {/* Final Tick Reference Dot */}
          {lastPoint && (
            <ReferenceDot
              x={lastPoint.date}
              y={lastPoint.price}
              r={4}
              fill={strokeColor}
              stroke="none"
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

