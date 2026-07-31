import React from 'react'
import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'

export default function MarketDisclosure() {
  return (
    <div className="bg-bg-subtle border-thin rounded-2xl p-5 my-6 text-xs text-text-secondary leading-relaxed">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
        <div>
          <strong className="block text-text font-bold mb-1">Market Data Disclosure</strong>
          <p className="font-semibold text-text-secondary">
            Prices shown are delayed by approximately 15 minutes and provided for educational reference purposes only. 
            They do not represent real-time quotes, financial advisories, or recommendations to buy or sell securities. 
            Market data is provided via Finnhub.
          </p>
          <div className="mt-2">
            <Link 
              href="/how-this-works" 
              className="text-accent hover:text-accent-hover font-bold underline transition-colors"
            >
              Learn more about our data sources & disclosures →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
