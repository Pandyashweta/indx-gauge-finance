'use client'

import React, { useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

type FilterBarProps = {
  sectors: { id: string; name: string; slug: string }[]
}

export default function FilterBar({ sectors }: FilterBarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()

  const currentSector = searchParams.get('sector') || ''
  const currentExchange = searchParams.get('exchange') || ''
  const currentCap = searchParams.get('cap') || ''

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.delete('page')

    startTransition(() => {
      router.push(`?${params.toString()}`)
    })
  }

  const clearFilters = () => {
    startTransition(() => {
      router.push('?')
    })
  }

  const hasActiveFilters = currentSector || currentExchange || currentCap

  return (
    <div className="flex flex-wrap items-end gap-4 py-4 border-b border-border mb-6">
      {/* Sector Filter */}
      <div className="flex flex-col min-w-[150px]">
        <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary mb-1">Sector</label>
        <select
          value={currentSector}
          onChange={(e) => handleFilterChange('sector', e.target.value)}
          className="text-xs bg-bg-subtle border border-border rounded-lg px-3 py-2 text-text font-medium focus:ring-1 focus:ring-accent outline-none"
        >
          <option value="">All Sectors</option>
          {sectors.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Exchange Filter */}
      <div className="flex flex-col min-w-[130px]">
        <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary mb-1">Exchange</label>
        <select
          value={currentExchange}
          onChange={(e) => handleFilterChange('exchange', e.target.value)}
          className="text-xs bg-bg-subtle border border-border rounded-lg px-3 py-2 text-text font-medium focus:ring-1 focus:ring-accent outline-none"
        >
          <option value="">All Exchanges</option>
          <option value="NYSE">NYSE</option>
          <option value="NASDAQ">NASDAQ</option>
          <option value="NYSEARCA">NYSEARCA</option>
        </select>
      </div>

      {/* Market Cap Filter */}
      <div className="flex flex-col min-w-[150px]">
        <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary mb-1">Market Cap</label>
        <select
          value={currentCap}
          onChange={(e) => handleFilterChange('cap', e.target.value)}
          className="text-xs bg-bg-subtle border border-border rounded-lg px-3 py-2 text-text font-medium focus:ring-1 focus:ring-accent outline-none"
        >
          <option value="">All Sizes</option>
          <option value="large">Large-Cap (&gt;$100B)</option>
          <option value="mid">Mid-Cap ($10B - $100B)</option>
          <option value="small">Small-Cap (&lt;$10B)</option>
        </select>
      </div>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="text-xs text-loss hover:text-red-700 font-semibold cursor-pointer underline px-2 py-2"
        >
          Reset Filters
        </button>
      )}
    </div>
  )
}
