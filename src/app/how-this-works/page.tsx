import React from 'react'
import Link from 'next/link'
import MarketDisclosure from '@/components/MarketDisclosure'

export default function HowThisWorksPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16 flex-1 w-full">
      <h1 className="text-3xl font-extrabold tracking-tight text-text mb-4 border-b border-border pb-4">
        How GAUGE. Works
      </h1>

      <p className="text-sm text-text-secondary leading-relaxed mb-6">
        GAUGE. is designed as a calm, educational finance portal. Understanding how our site retrieves data, displays metrics, and maintains compliance is essential.
      </p>

      <h2 className="text-xl font-bold text-text mt-8 mb-3">1. Delayed Stock & ETF Quotes</h2>
      <p className="text-xs text-text-secondary leading-relaxed mb-6">
        All price data shown across our markets directory, sector aggregates, and side-by-side comparison tables is delayed by approximately 15 minutes. We retrieve quotes from public data APIs and cache them in our local database.
      </p>

      <h2 className="text-xl font-bold text-text mt-8 mb-3">2. Data Provider</h2>
      <p className="text-xs text-text-secondary leading-relaxed mb-6">
        Our primary data provider is <strong>Twelve Data</strong>. When our automatic synchronizer runs, it updates local symbol listings with the latest delayed closing prices. If no API key is available or rate limits are reached, the system operates in a simulated local mock mode to ensure pages remain responsive and navigable.
      </p>

      <h2 className="text-xl font-bold text-text mt-8 mb-3">3. No Trading & No Brokerage Integrations</h2>
      <p className="text-xs text-text-secondary leading-relaxed mb-6">
        GAUGE. is strictly a reference tool. We do not permit users to create accounts for trading, connect wallets, link brokerages, or place live orders. Because there are no financial transactions or real capital at risk, you can learn about stock movements in a relaxed, risk-free context.
      </p>

      <h2 className="text-xl font-bold text-text mt-8 mb-3">4. Interactive Glossaries & Explanations</h2>
      <p className="text-xs text-text-secondary leading-relaxed mb-6">
        You will see dotted underlines with a small info icon (ⓘ) next to statistical headings like Market Cap, P/E Ratio, and Dividend Yield. Hovering or tapping these labels displays a popup containing their definitions. You can click on the term link to view the complete glossary page explaining the metric.
      </p>

      {/* Embedded Market Disclosure */}
      <MarketDisclosure />

      <div className="mt-12 pt-6 border-t border-border flex items-center justify-between text-xs font-semibold">
        <Link href="/about" className="text-accent hover:underline">
          ← About GAUGE.
        </Link>
        <Link href="/contact" className="text-accent hover:underline">
          Contact the Operator →
        </Link>
      </div>
    </div>
  )
}
