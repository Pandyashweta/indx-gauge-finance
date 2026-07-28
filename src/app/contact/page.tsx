'use client'

import React, { useState } from 'react'
import { submitContactForm } from './actions'

export default function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ success?: boolean; error?: string | null } | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)

    const formData = new FormData()
    formData.append('name', name)
    formData.append('email', email)
    formData.append('subject', subject)
    formData.append('message', message)

    const result = await submitContactForm(null, formData)
    setStatus(result)
    setLoading(false)

    if (result.success) {
      // Clear form inputs
      setName('')
      setEmail('')
      setSubject('')
      setMessage('')
    }
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-16 flex-1 w-full">
      <h1 className="text-3xl font-extrabold tracking-tight text-text mb-4 border-b border-border pb-4">
        Contact the Operator
      </h1>
      <p className="text-sm text-text-secondary leading-relaxed mb-8">
        Have questions about GAUGE.'s educational summaries, sector indices, or data disclosures? Submit your query below and our team will review it.
      </p>

      {status?.success && (
        <div className="bg-gain/10 border border-gain/20 text-gain rounded-card p-4 mb-6 text-xs font-semibold">
          🎉 Thank you! Your message has been submitted successfully to the operator.
        </div>
      )}

      {status?.error && (
        <div className="bg-loss/10 border border-loss/20 text-loss rounded-card p-4 mb-6 text-xs font-semibold">
          ⚠️ Error: {status.error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="name" className="block text-[10px] font-bold uppercase tracking-wider text-text-secondary mb-1">
            Your Name
          </label>
          <input
            type="text"
            id="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
            className="w-full px-4 py-2.5 bg-bg-subtle border border-border rounded-lg text-text text-xs focus:outline-none focus:ring-1 focus:ring-accent focus:border-transparent transition-all"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-[10px] font-bold uppercase tracking-wider text-text-secondary mb-1">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            className="w-full px-4 py-2.5 bg-bg-subtle border border-border rounded-lg text-text text-xs focus:outline-none focus:ring-1 focus:ring-accent focus:border-transparent transition-all"
          />
        </div>

        <div>
          <label htmlFor="subject" className="block text-[10px] font-bold uppercase tracking-wider text-text-secondary mb-1">
            Subject
          </label>
          <input
            type="text"
            id="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            disabled={loading}
            className="w-full px-4 py-2.5 bg-bg-subtle border border-border rounded-lg text-text text-xs focus:outline-none focus:ring-1 focus:ring-accent focus:border-transparent transition-all"
          />
        </div>

        <div>
          <label htmlFor="message" className="block text-[10px] font-bold uppercase tracking-wider text-text-secondary mb-1">
            Message
          </label>
          <textarea
            id="message"
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={loading}
            className="w-full px-4 py-2.5 bg-bg-subtle border border-border rounded-lg text-text text-xs focus:outline-none focus:ring-1 focus:ring-accent focus:border-transparent transition-all resize-y"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent hover:bg-accent-hover text-white font-bold py-3 rounded-lg text-xs tracking-wider uppercase transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Submitting Message...' : 'Submit Message'}
        </button>
      </form>
    </div>
  )
}
