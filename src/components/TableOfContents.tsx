'use client'

import React, { useEffect, useState } from 'react'

type HeadingItem = {
  text: string
  id: string
}

type TableOfContentsProps = {
  headings: HeadingItem[]
}

export default function TableOfContents({ headings }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>('')

  useEffect(() => {
    if (headings.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        })
      },
      {
        rootMargin: '-80px 0px -70% 0px', // Adjusted to highlight when header is near the top
        threshold: 0,
      }
    )

    headings.forEach((h) => {
      const el = document.getElementById(h.id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [headings])

  if (headings.length === 0) return null

  return (
    <nav className="sticky top-24 self-start max-w-[240px] pl-6 border-l border-border select-none">
      <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-text mb-4">
        Table of Contents
      </h4>
      <ul className="space-y-3 text-xs font-semibold">
        {headings.map((h) => {
          const isActive = h.id === activeId
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                className={`block transition-all-150 py-0.5 border-l-2 pl-3 -ml-[25px] ${
                  isActive
                    ? 'border-accent text-accent font-bold pl-3'
                    : 'border-transparent text-text-secondary hover:text-accent'
                }`}
              >
                {h.text}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
