'use client'

import React, { useState } from 'react'
import { Mail, CheckCircle2 } from 'lucide-react'

export default function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || !message) return
    setSubmitted(true)
    setName('')
    setEmail('')
    setMessage('')
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-16 flex-1 w-full space-y-6">
      <h1 className="text-3xl font-black text-text border-b border-border pb-4">
        Contact Us
      </h1>
      <p className="text-xs text-text-secondary leading-relaxed font-semibold">
        Have questions about Fincue, feature ideas, or feedback? Drop us a line below or reach out directly via email.
      </p>

      {submitted ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
          <h3 className="text-sm font-bold text-text">Message Received!</h3>
          <p className="text-xs text-text-secondary leading-relaxed font-medium">
            Thank you for reaching out. Since Fincue is a database-free educational sandbox, 
            this form was processed client-side. We will review your message shortly.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Your Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text"
              placeholder="Alex Johnson"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text"
              placeholder="alex@example.com"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Message</label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text resize-none"
              placeholder="How can we help you?"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-xl transition-all shadow-sm"
          >
            Submit Message
          </button>
        </form>
      )}

      <div className="pt-6 border-t border-border flex flex-col items-center gap-2">
        <span className="text-[10px] uppercase font-bold text-text-muted">Or Email Directly</span>
        <a
          href="mailto:hello@fincue.com"
          className="flex items-center gap-1.5 text-xs font-bold text-accent hover:underline"
        >
          <Mail className="w-4 h-4" />
          hello@fincue.com
        </a>
      </div>
    </div>
  )
}
