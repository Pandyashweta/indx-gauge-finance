'use client'

import React, { useState, useEffect, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function SearchInput() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentQuery = searchParams.get('q') || ''
  
  const [prevQuery, setPrevQuery] = useState(currentQuery)
  const [value, setValue] = useState(currentQuery)
  const [, startTransition] = useTransition()

  // Sync state if URL changes externally (synchronously during render)
  if (currentQuery !== prevQuery) {
    setPrevQuery(currentQuery)
    setValue(currentQuery)
  }

  // Debounced input change
  useEffect(() => {
    const timer = setTimeout(() => {
      if (value !== currentQuery) {
        const params = new URLSearchParams(searchParams.toString())
        if (value) {
          params.set('q', value)
        } else {
          params.delete('q')
        }
        // Reset page on new search
        params.delete('page')
        
        startTransition(() => {
          router.push(`?${params.toString()}`)
        })
      }
    }, 300)
    
    return () => clearTimeout(timer)
  }, [value, currentQuery, searchParams, router])

  return (
    <div className="relative w-full max-w-xl mx-auto">
      <input
        type="text"
        placeholder="Search by stock ticker or company name (e.g. AAPL, Apple)..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-full px-6 py-4 rounded-full border border-border bg-white text-text focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent text-sm md:text-base shadow-sm transition-all duration-150"
      />
      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted select-none">
        🔍
      </div>
    </div>
  )
}
