import React from 'react'
import Link from 'next/link'

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16 flex-1 w-full">
      <h1 className="text-3xl font-extrabold tracking-tight text-text mb-4 border-b border-border pb-4">
        About GAUGE.
      </h1>
      
      <p className="text-sm text-text-secondary leading-relaxed mb-6">
        Welcome to <strong>GAUGE.</strong>, an independent financial learning dashboard built specifically for beginners who want to understand market pricing, stocks, and ETFs without the pressure of live trading platforms.
      </p>

      <h2 className="text-xl font-bold text-text mt-8 mb-3">Our Core Philosophy</h2>
      <p className="text-xs text-text-secondary leading-relaxed mb-6">
        Most financial websites are built to push transaction volume—brokerages want you to buy and sell, trading platforms highlight volatile day-to-day movers, and analytical tools overwhelm with complex options jargon. We believe this noise acts as a barrier to understanding. GAUGE. is built as a <strong>reference-only learning tool</strong>.
      </p>

      <h2 className="text-xl font-bold text-text mt-8 mb-3">What We Do</h2>
      <ul className="list-disc pl-5 text-xs text-text-secondary leading-relaxed space-y-2 mb-6">
        <li><strong>No trading allowed:</strong> We do not hold wallets, process payments, connect to brokerages, or allow you to execute trades. You cannot lose real money here.</li>
        <li><strong>Delayed data:</strong> Our market charts and metrics are delayed by approximately 15 minutes. This delay provides a calm learning environment free from real-time charts pressure.</li>
        <li><strong>Plain English breakdowns:</strong> We explain technical concepts (like P/E ratios and Market Capitalization) using simple hoverable tooltips.</li>
      </ul>

      <h2 className="text-xl font-bold text-text mt-8 mb-3">Compliance & Financial Safety</h2>
      <div className="bg-amber-50 border border-amber-200 rounded-card p-5 my-6 text-xs text-amber-800 leading-relaxed">
        <strong className="block text-amber-950 font-bold mb-1">⚖️ Educational Notice</strong>
        <p>
          GAUGE. does not offer investment advice, stock recommendations, or financial advisory services. All charts, indices, and summaries are displayed for training purposes only. Always consult a licensed advisor before making financial decisions.
        </p>
      </div>

      <div className="mt-12 pt-6 border-t border-border flex items-center justify-between text-xs font-semibold">
        <Link href="/how-this-works" className="text-accent hover:underline">
          How this site works →
        </Link>
        <Link href="/contact" className="text-accent hover:underline">
          Contact the Operator →
        </Link>
      </div>
    </div>
  )
}
