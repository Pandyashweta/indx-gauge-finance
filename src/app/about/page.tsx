import React from 'react'
import Link from 'next/link'
import { Info } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16 flex-1 w-full space-y-6">
      <h1 className="text-3xl font-black text-text border-b border-border pb-4">
        About Fincue
      </h1>
      
      <p className="text-xs text-text-secondary leading-relaxed font-semibold">
        Fincue is a personal portfolio project that gathers simple, standalone finance tools into a single, clean interface. 
        It is designed to give you instant, calculator-based answers without forcing you to create an account, accept cookies, or look at banner ads.
      </p>

      <h2 className="text-lg font-bold text-text pt-4">Our Goal</h2>
      <p className="text-xs text-text-secondary leading-relaxed font-semibold">
        Most financial websites are bloated with corporate branding, sales funnels, and tracking codes. Fincue is built to be a quiet place: 
        an educational sandbox where you can calculate a loan amortization table or map out a monthly budget without being pushed to buy a financial product.
      </p>

      <h2 className="text-lg font-bold text-text pt-4">Educational Sandbox</h2>
      <div className="bg-accent-soft/30 border border-accent/20 rounded-2xl p-5 flex gap-4 items-start">
        <Info className="w-5 h-5 text-accent shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-text uppercase tracking-wider">Note to Users</h4>
          <p className="text-xs text-text-secondary leading-relaxed font-semibold">
            All calculators and outputs are illustrative. We do not integrate with banks, brokers, or trading servers, and we do not save your budget lists on our servers. 
            Fincue is strictly a reference tool.
          </p>
        </div>
      </div>

      <div className="mt-12 pt-6 border-t border-border flex items-center justify-between text-xs font-bold">
        <Link href="/how-this-works" className="text-accent hover:underline">
          How this site works →
        </Link>
        <Link href="/contact" className="text-accent hover:underline">
          Contact us →
        </Link>
      </div>
    </div>
  )
}
