import React from 'react'

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16 flex-1 w-full">
      <h1 className="text-3xl font-extrabold tracking-tight text-text mb-4 border-b border-border pb-4">
        Privacy Policy
      </h1>
      <p className="text-xs text-text-secondary leading-relaxed mb-4">
        Last Updated: July 2026
      </p>
      <p className="text-sm text-text-secondary leading-relaxed mb-6">
        At GAUGE., your privacy is of extreme importance to us. As an educational portal, we do not require account registration for browsing market data, we do not integrate tracking wallets, and we do not sell customer email lists.
      </p>

      <h2 className="text-lg font-bold text-text mt-8 mb-3">1. Information We Collect</h2>
      <p className="text-xs text-text-secondary leading-relaxed mb-6">
        We only collect information that you explicitly submit to us. If you fill out the Contact Form, we receive your name, email address, subject, and message. This information is stored in our secure database purely to answer your query.
      </p>

      <h2 className="text-lg font-bold text-text mt-8 mb-3">2. Third-Party Analytics</h2>
      <p className="text-xs text-text-secondary leading-relaxed mb-6">
        We may render standard operator-injected tracking scripts (such as Google Analytics or Search Console tags) to analyze website traffic. These scripts do not collect sensitive investment data, since you cannot execute any trades on GAUGE.
      </p>

      <h2 className="text-lg font-bold text-text mt-8 mb-3">3. Cookies</h2>
      <p className="text-xs text-text-secondary leading-relaxed mb-6">
        We use cookies to maintain basic administrator sessions for logging into the Payload CMS. Regular visitors do not have tracking cookies enabled.
      </p>
    </div>
  )
}
