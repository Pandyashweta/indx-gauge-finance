import React from 'react'

type ChangePillProps = {
  changePercent: number
  changeAbsolute?: number
  className?: string
}

export default function ChangePill({ changePercent, changeAbsolute, className = '' }: ChangePillProps) {
  const isGain = changePercent >= 0
  const sign = isGain ? '+' : ''
  const displayVal = changeAbsolute !== undefined 
    ? `${sign}${changeAbsolute.toFixed(2)} (${sign}${changePercent.toFixed(2)}%)`
    : `${sign}${changePercent.toFixed(2)}%`

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums select-none ${
        isGain 
          ? 'bg-gain/10 text-gain' 
          : 'bg-loss/10 text-loss'
      } ${className}`}
    >
      {isGain ? '▲' : '▼'} {displayVal}
    </span>
  )
}
