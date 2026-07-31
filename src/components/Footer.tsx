'use client'

import React from 'react'
import Link from 'next/link'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="w-full bg-white border-t border-border mt-auto py-12 px-6 md:px-12">
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
        {/* Column 1: Tools */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-text mb-4">Tools</h4>
          <ul className="space-y-2 text-xs font-semibold text-text-secondary">
            <li><Link href="/budget-calculator" className="hover:text-accent transition-colors">Budget Calculator</Link></li>
            <li><Link href="/loan-calculator" className="hover:text-accent transition-colors">Loan/EMI Calculator</Link></li>
            <li><Link href="/stock-compare" className="hover:text-accent transition-colors">Stock Compare</Link></li>
            <li><Link href="/expense-tracker" className="hover:text-accent transition-colors">Expense Tracker</Link></li>
            <li><Link href="/investor-quiz" className="hover:text-accent transition-colors">Investor Quiz</Link></li>
          </ul>
        </div>

        {/* Column 2: Resources */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-text mb-4">Resources</h4>
          <ul className="space-y-2 text-xs font-semibold text-text-secondary">
            <li><Link href="/about" className="hover:text-accent transition-colors">About Us</Link></li>
            <li><Link href="/how-this-works" className="hover:text-accent transition-colors">How This Works</Link></li>
            <li><Link href="/contact" className="hover:text-accent transition-colors">Contact</Link></li>
          </ul>
        </div>

        {/* Column 3: Legal */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-text mb-4">Legal</h4>
          <ul className="space-y-2 text-xs font-semibold text-text-secondary">
            <li><Link href="/privacy" className="hover:text-accent transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-accent transition-colors">Terms of Use</Link></li>
            <li><Link href="/disclaimer" className="hover:text-accent transition-colors">Disclaimer</Link></li>
          </ul>
        </div>

        {/* Column 4: About Fincue */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-text mb-4">Fincue</h4>
          <p className="text-xs text-text-secondary leading-relaxed mb-4 font-medium">
            Small, free finance tools to help you understand your money and the market — no signup required.
          </p>
          <div className="flex gap-3 text-xs text-text-muted">
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">Twitter</a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">GitHub</a>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-6xl mx-auto pt-8 border-t border-border text-center md:text-left space-y-4">
        <p className="text-[11px] text-text-muted leading-relaxed">
          © {currentYear} Fincue. All tools are for educational purposes only and do not constitute financial advice. 
          Market data is delayed and provided via Finnhub. Not affiliated with any bank, broker, or exchange.
        </p>
      </div>
    </footer>
  )
}
