import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'

export default async function Footer() {
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({
    slug: 'site-settings',
  })

  const disclosure = settings?.footerDisclosureText || 
    'Prices shown are delayed and provided for educational purposes only — not real-time, not investment advice, and not a recommendation to buy or sell. Indx is an independent learning resource. We are not a brokerage and do not execute trades.'

  return (
    <footer className="w-full bg-white border-t border-border mt-auto py-12 px-6 md:px-12">
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
        {/* Logo and Brand Info */}
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="flex items-center gap-2 mb-4 font-bold text-lg tracking-tight text-text">
            <span className="h-2 w-2 rounded-full bg-accent"></span>
            {settings?.siteName || 'Indx'}
          </Link>
          <p className="text-xs text-text-secondary leading-relaxed max-w-xs">
            Learn to navigate and understand the stock market with plain-language metrics and interactive tools.
          </p>
        </div>

        {/* Column 1: Market Directories */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-text mb-4">Markets</h4>
          <ul className="space-y-2 text-xs font-medium text-text-secondary">
            <li><Link href="/markets" className="hover:text-accent transition-colors">Browse Tickers</Link></li>
            <li><Link href="/sectors" className="hover:text-accent transition-colors">Market Sectors</Link></li>
            <li><Link href="/compare" className="hover:text-accent transition-colors">Compare Tickers</Link></li>
          </ul>
        </div>

        {/* Column 2: Resources */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-text mb-4">Resources</h4>
          <ul className="space-y-2 text-xs font-medium text-text-secondary">
            <li><Link href="/guides" className="hover:text-accent transition-colors">Evergreen Guides</Link></li>
            <li><Link href="/glossary" className="hover:text-accent transition-colors">A-Z Glossary</Link></li>
            <li><Link href="/blog" className="hover:text-accent transition-colors">Market Commentary</Link></li>
          </ul>
        </div>

        {/* Column 3: Legal & Support */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-text mb-4">Product Info</h4>
          <ul className="space-y-2 text-xs font-medium text-text-secondary">
            <li><Link href="/about" className="hover:text-accent transition-colors">About Us</Link></li>
            <li><Link href="/how-this-works" className="hover:text-accent transition-colors">How This Works</Link></li>
            <li><Link href="/contact" className="hover:text-accent transition-colors">Contact Operator</Link></li>
            <li><Link href="/privacy" className="hover:text-accent transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-accent transition-colors">Terms of Service</Link></li>
          </ul>
        </div>
      </div>

      {/* Global Disclaimer & Attribution */}
      <div className="max-w-6xl mx-auto pt-8 border-t border-border flex flex-col gap-4">
        <p className="text-[11px] text-text-muted leading-relaxed text-center md:text-left">
          {disclosure}
        </p>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-text-muted">
          <span>
            © {new Date().getFullYear()} {settings?.siteName || 'Indx'}. All rights reserved.
          </span>
          <span>
            Data delayed by ~15 minutes. Financial data provided by{' '}
            <a href="https://twelvedata.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-accent">
              Twelve Data
            </a>{' '}
            terms of service apply.
          </span>
        </div>
      </div>
    </footer>
  )
}
