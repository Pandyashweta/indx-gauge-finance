'use client'

import React, { useState } from 'react'

type GlossaryTooltipProps = {
  term: string
  definition: string
  children: React.ReactNode
}

export default function GlossaryTooltip({ term, definition, children }: GlossaryTooltipProps) {
  const [visible, setVisible] = useState(false)

  return (
    <span 
      className="relative inline-flex items-center gap-1 cursor-help group"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      <span className="border-b border-dashed border-text-secondary group-hover:border-accent group-hover:text-accent transition-colors duration-150">
        {children}
      </span>
      <span className="text-text-muted hover:text-accent text-[11px] select-none leading-none inline-block">
        ⓘ
      </span>

      {visible && (
        <span className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-white text-text text-xs rounded-lg shadow-lg border border-border transition-all duration-150 animate-in fade-in slide-in-from-bottom-1">
          <strong className="block font-semibold mb-1 text-accent">{term}</strong>
          <span className="block text-text-secondary leading-relaxed">{definition}</span>
          <span className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-white" />
        </span>
      )}
    </span>
  )
}
