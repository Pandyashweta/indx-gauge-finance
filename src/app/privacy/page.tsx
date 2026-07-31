import React from 'react'

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16 flex-1 w-full space-y-6">
      <h1 className="text-3xl font-black text-text border-b border-border pb-4">
        Privacy Policy
      </h1>
      <p className="text-xs text-text-muted">
        Last Updated: July 2026
      </p>
      
      <p className="text-xs text-text-secondary leading-relaxed font-semibold">
        At Fincue, your privacy is paramount. Because we are an educational sandbox, we design our services to require as little of your personal information as possible.
      </p>

      <h2 className="text-lg font-bold text-text pt-4">1. No Database Collection</h2>
      <p className="text-xs text-text-secondary leading-relaxed font-medium">
        We do not maintain databases of user records, budgets, loans, or expense logs. When you input calculations on Fincue, 
        they are processed locally in your browser memory and discarded when you navigate away.
      </p>

      <h2 className="text-lg font-bold text-text pt-4">2. Local Browser Storage</h2>
      <p className="text-xs text-text-secondary leading-relaxed font-medium">
        The Expense Tracker tool utilizes browser <code>localStorage</code> to keep your entries available across sessions. 
        This data stays strictly on your physical machine. We have no way to access, retrieve, or delete your transaction history. 
        If you wish to clear this history, you can do so in the settings of your web browser.
      </p>

      <h2 className="text-lg font-bold text-text pt-4">3. External Links & APIs</h2>
      <p className="text-xs text-text-secondary leading-relaxed font-medium">
        Our Stock Compare tool fetches price information through our server to keep APIs secure. 
        No identifying details or personal financial profiles are transmitted during these fetches.
      </p>
    </div>
  )
}
