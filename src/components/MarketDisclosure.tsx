import { getPayload } from 'payload'
import config from '@/payload.config'
import RichText from './RichText'
import Link from 'next/link'

export default async function MarketDisclosure() {
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({
    slug: 'market-data-settings',
  })

  return (
    <div className="bg-bg-subtle border-thin rounded-card p-5 my-6 text-xs text-text-secondary leading-relaxed">
      <div className="flex items-start gap-3">
        <span className="text-accent font-semibold text-lg leading-none select-none mt-0.5">⚠️</span>
        <div>
          <strong className="block text-text font-semibold mb-1">Market Data Disclosure</strong>
          {settings?.dataDelayDisclosureText ? (
            <RichText content={settings.dataDelayDisclosureText} />
          ) : (
            <p>
              Prices shown are delayed and provided for educational purposes only — not real-time, not investment advice, and not a recommendation to buy or sell. Data via Twelve Data. Always do your own research or consult a licensed financial advisor before making financial decisions.
            </p>
          )}
          <div className="mt-2">
            <Link href="/how-this-works" className="text-accent hover:text-accent-hover font-semibold underline transition-colors">
              Learn more about our data sources & disclosures →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
