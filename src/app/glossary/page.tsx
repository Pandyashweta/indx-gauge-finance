import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'

export const revalidate = 300

export default async function GlossaryHubPage() {
  const payload = await getPayload({ config })

  // Fetch all glossary terms sorted alphabetically
  const glossaryRes = await payload.find({
    collection: 'glossary',
    limit: 100,
    sort: 'term',
  })
  const terms = glossaryRes.docs

  // Group terms by starting letter
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
  const groupedTerms: Record<string, typeof terms> = {}
  
  terms.forEach((t) => {
    const firstLetter = t.term.trim().charAt(0).toUpperCase()
    if (!groupedTerms[firstLetter]) {
      groupedTerms[firstLetter] = []
    }
    groupedTerms[firstLetter].push(t)
  })

  const activeLetters = Object.keys(groupedTerms).sort()

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 flex-1 w-full">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-text mb-3">
          A-Z Financial Glossary
        </h1>
        <p className="text-sm text-text-secondary max-w-xl mx-auto leading-relaxed">
          Struggling with investing terminology? Browse our complete dictionary of plain-English explanations for common stock market indicators and investment abbreviations.
        </p>
      </div>

      {/* A-Z Letter Filter Strip */}
      <div className="bg-bg-subtle border-thin rounded-card p-4 mb-10 flex flex-wrap justify-center gap-1.5 md:gap-3 sticky top-4 z-20 shadow-sm">
        {alphabet.map((letter) => {
          const hasTerms = !!groupedTerms[letter]
          return hasTerms ? (
            <a
              key={letter}
              href={`#letter-${letter}`}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-white border border-border text-accent hover:bg-accent hover:text-white transition-colors"
            >
              {letter}
            </a>
          ) : (
            <span
              key={letter}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-text-muted select-none"
            >
              {letter}
            </span>
          )
        })}
      </div>

      {/* Alphabetical Sections */}
      <div className="space-y-12">
        {activeLetters.map((letter) => (
          <div key={letter} id={`letter-${letter}`} className="scroll-mt-24 border-t border-border pt-6 first:border-t-0 first:pt-0">
            <h2 className="text-2xl font-black text-accent mb-6 select-none">{letter}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groupedTerms[letter].map((t) => (
                <div
                  key={t.id}
                  className="bg-white border-thin hover:border-accent p-5 rounded-card shadow-sm hover:shadow-md transition-all-150 flex flex-col justify-between group"
                >
                  <div>
                    <h3 className="text-xs font-bold text-text mb-2 group-hover:text-accent transition-colors select-all">
                      {t.term}
                    </h3>
                    <p className="text-[11px] text-text-secondary leading-relaxed mb-4">
                      {t.shortDefinition}
                    </p>
                  </div>
                  <Link
                    href={`/glossary/${t.slug}`}
                    className="text-[10px] text-accent hover:text-accent-hover font-bold hover:underline transition-colors mt-auto"
                  >
                    View detailed explanation →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
