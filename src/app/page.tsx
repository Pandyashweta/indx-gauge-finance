'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { 
  Calculator, 
  Percent, 
  BarChart3, 
  Wallet, 
  HelpCircle, 
  ChevronDown, 
  Compass, 
  Info 
} from 'lucide-react'

type ToolCardProps = {
  icon: React.ReactNode
  name: string
  description: string
  href: string
}

function ToolCard({ icon, name, description, href }: ToolCardProps) {
  return (
    <Link 
      href={href} 
      className="bg-white border-thin hover:border-accent p-6 rounded-2xl shadow-sm hover:shadow-md transition-all-150 flex flex-col justify-between group relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-bg-subtle group-hover:bg-accent transition-colors" />
      <div className="space-y-4">
        <div className="p-3 bg-accent-soft text-accent rounded-xl w-fit">
          {icon}
        </div>
        <h3 className="text-base font-bold text-text group-hover:text-accent transition-colors">
          {name}
        </h3>
        <p className="text-xs text-text-secondary leading-relaxed font-medium">
          {description}
        </p>
      </div>
      <div className="pt-4 border-t border-border mt-4 flex items-center justify-between text-xs font-bold text-accent group-hover:text-accent-hover">
        <span>Open tool</span>
        <span>→</span>
      </div>
    </Link>
  )
}

type FaqItemProps = {
  question: string
  answer: string
}

function FaqItem({ question, answer }: FaqItemProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="border-thin rounded-2xl bg-white overflow-hidden shadow-sm">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between text-left text-xs font-bold text-text hover:bg-bg-subtle transition-colors"
      >
        <span>{question}</span>
        <ChevronDown className={`w-4 h-4 text-text-secondary transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="px-6 pb-4 pt-2 text-xs text-text-secondary leading-relaxed border-t border-border bg-bg-subtle/30">
          {answer}
        </div>
      )}
    </div>
  )
}

export default function FincueHub() {
  const tools = [
    {
      icon: <Wallet className="w-5 h-5" />,
      name: 'Budget Calculator',
      description: 'Enter your income and expenses to visualize your spending categories and check your recommended savings rate.',
      href: '/budget-calculator',
    },
    {
      icon: <Percent className="w-5 h-5" />,
      name: 'Loan/EMI Calculator',
      description: 'Calculate monthly loan payments (EMI) and view a full amortization breakdown and principal repayment curve.',
      href: '/loan-calculator',
    },
    {
      icon: <BarChart3 className="w-5 h-5" />,
      name: 'Stock Compare',
      description: 'Select and compare up to four stock and ETF symbols side by side using delayed price data and performance metrics.',
      href: '/stock-compare',
    },
    {
      icon: <Calculator className="w-5 h-5" />,
      name: 'Expense Tracker',
      description: 'Log and edit your daily expenses. Data persists locally in your browser, keeping your records entirely private.',
      href: '/expense-tracker',
    },
    {
      icon: <Compass className="w-5 h-5" />,
      name: 'Investor Quiz',
      description: 'Take a short quiz to identify your investing risk tolerance and see matching educational portfolio profiles.',
      href: '/investor-quiz',
    },
  ]

  const faqs = [
    {
      question: 'Is my data saved anywhere?',
      answer: 'No. Fincue is designed as a completely client-side tool. None of the budget numbers, loans, or expenses you input reach any database. The Expense Tracker stores data directly inside your browser using localStorage, and it remains there unless you clear your browser history.',
    },
    {
      question: 'Is this financial advice?',
      answer: 'Absolutely not. All tools, charts, and results on Fincue are purely illustrative and intended for educational purposes only. Always consult a licensed financial advisor before making any investment or budgeting decisions.',
    },
    {
      question: 'Do I need an account or sign up?',
      answer: 'No. Fincue has no login, sign-up forms, or premium tiers. Every tool is 100% free and instantly usable right from the page.',
    },
  ]

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 md:py-16 space-y-16 flex-1 w-full">
      {/* Hero */}
      <section className="text-center space-y-4 max-w-3xl mx-auto py-4">
        <span className="text-[9px] uppercase tracking-widest font-black text-accent bg-accent-soft px-3 py-1 rounded-full border border-accent/15">
          100% Free & Open Source
        </span>
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-text leading-tight">
          Small tools to help you understand your money.
        </h1>
        <p className="text-xs md:text-sm text-text-secondary leading-relaxed font-semibold max-w-xl mx-auto">
          No signup. No trading. Just fast, clear financial calculators and comparisons to map out your finances.
        </p>
      </section>

      {/* Tools Grid */}
      <section id="tools-grid" className="scroll-mt-24">
        <div className="text-center mb-8">
          <h2 className="text-lg font-black text-text">Choose a Tool</h2>
          <p className="text-xs text-text-muted mt-1">Select from our list of standalone utility apps</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => (
            <ToolCard key={tool.name} {...tool} />
          ))}
        </div>
      </section>

      {/* Why Fincue Info Section */}
      <section className="bg-bg-subtle border-thin rounded-3xl p-8 max-w-4xl mx-auto flex flex-col md:flex-row gap-6 items-center shadow-sm">
        <div className="p-4 bg-white rounded-2xl border-thin text-accent shadow-sm shrink-0">
          <Info className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-black text-text uppercase tracking-wider">Why We Built Fincue</h3>
          <p className="text-xs text-text-secondary leading-relaxed font-medium">
            Financial platforms have become bloated with alerts, ads, and login requests. Fincue is the opposite. 
            We build simple, clean calculators with zero trackers, cookies, or corporate affiliations. 
            Whether you are evaluating a car loan or checking a stock price, our tools serve as a quiet, reference sandbox.
          </p>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-2xl mx-auto space-y-6">
        <div className="text-center">
          <h2 className="text-base font-black text-text">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <FaqItem key={faq.question} {...faq} />
          ))}
        </div>
      </section>
    </div>
  )
}
