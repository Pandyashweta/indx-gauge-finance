import React from 'react'

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16 flex-1 w-full">
      <h1 className="text-3xl font-extrabold tracking-tight text-text mb-4 border-b border-border pb-4">
        Terms of Service
      </h1>
      <p className="text-xs text-text-secondary leading-relaxed mb-4">
        Last Updated: July 2026
      </p>

      <h2 className="text-lg font-bold text-text mt-8 mb-3">1. Acceptance of Terms</h2>
      <p className="text-xs text-text-secondary leading-relaxed mb-6">
        By accessing and browsing GAUGE., you agree to be bound by these terms. If you do not agree, please exit the site.
      </p>

      <h2 className="text-lg font-bold text-text mt-8 mb-3">2. Educational Purposes Only</h2>
      <p className="text-xs text-text-secondary leading-relaxed mb-6">
        All market indexes, tickers, graphs, and guides are provided for educational reference only. We do not provide real-time data feeds, financial advisor recommendations, or trading opportunities. All information is provided "as is" with no warranty of correctness.
      </p>

      <h2 className="text-lg font-bold text-text mt-8 mb-3">3. No Brokerage Liability</h2>
      <p className="text-xs text-text-secondary leading-relaxed mb-6">
        GAUGE. does not process buy or sell orders, does not hold investor capital, and is not a financial brokerage. We are not liable for any investment losses incurred by users on third-party brokerages.
      </p>
    </div>
  )
}
