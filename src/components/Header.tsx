'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Budget Calculator', href: '/budget-calculator' },
    { name: 'Loan/EMI Calculator', href: '/loan-calculator' },
    { name: 'Stock Compare', href: '/stock-compare' },
    { name: 'Expense Tracker', href: '/expense-tracker' },
    { name: 'Investor Quiz', href: '/investor-quiz' },
  ]

  return (
    <header className="w-full bg-white border-b border-border sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 md:px-12 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="h-2.5 w-2.5 rounded-full bg-accent"></span>
          <span className="text-xl font-bold tracking-tight text-text group-hover:text-accent transition-colors">
            Fincue.
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-xs font-semibold text-text-secondary hover:text-accent transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* CTA Button */}
        <div className="hidden xl:block">
          <Link
            href="/#tools-grid"
            className="px-4 py-2 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-xl transition-all-150 shadow-sm"
          >
            Try a tool
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="xl:hidden text-text-secondary hover:text-accent transition-colors"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className="xl:hidden bg-white border-b border-border py-4 px-6 space-y-4 animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="text-sm font-semibold text-text-secondary hover:text-accent transition-colors py-1.5"
              >
                {link.name}
              </Link>
            ))}
          </nav>
          <div className="pt-2 border-t border-border">
            <Link
              href="/#tools-grid"
              onClick={() => setIsMenuOpen(false)}
              className="block w-full text-center px-4 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-bold rounded-xl transition-all"
            >
              Try a tool
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
