'use client'

import React, { useState, useMemo } from 'react'
import { Compass, HelpCircle, ArrowRight, RotateCcw, AlertTriangle, ShieldCheck } from 'lucide-react'

interface Question {
  id: number
  question: string
  options: {
    text: string
    score: number
  }[]
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    question: 'What is your primary investment goal?',
    options: [
      { text: 'Preserve my capital and avoid any nominal losses', score: 1 },
      { text: 'Balance capital preservation with moderate inflation-beating growth', score: 2 },
      { text: 'Maximize long-term wealth growth, accepting high price swings', score: 3 },
    ],
  },
  {
    id: 2,
    question: 'What is your investment time horizon (when will you need the cash)?',
    options: [
      { text: 'Short term: Under 3 years', score: 1 },
      { text: 'Medium term: 3 to 7 years', score: 2 },
      { text: 'Long term: 7+ years', score: 3 },
    ],
  },
  {
    id: 3,
    question: 'How would you react if your portfolio declined by 20% in a market downturn?',
    options: [
      { text: 'Panic and sell all remaining investments to prevent further losses', score: 1 },
      { text: 'Hold my position and wait for the market recovery, but feel anxious', score: 2 },
      { text: 'View it as a buying opportunity and add more funds at discounted prices', score: 3 },
    ],
  },
  {
    id: 4,
    question: 'Which statement best describes your understanding of stock market volatility?',
    options: [
      { text: 'I am uncomfortable with volatility and want stable, predictable returns', score: 1 },
      { text: 'I understand volatility is normal but prefer to keep swings moderate', score: 2 },
      { text: 'I accept volatility is the price to pay for superior historical returns', score: 3 },
    ],
  },
  {
    id: 5,
    question: 'What is your current level of investing experience?',
    options: [
      { text: 'Beginner: I have never bought stocks or mutual funds before', score: 1 },
      { text: 'Intermediate: I understand basic indicators and own index funds/ETFs', score: 2 },
      { text: 'Advanced: I manage a custom portfolio and understand asset valuations', score: 3 },
    ],
  },
]

const PROFILES = {
  Conservative: {
    title: 'Conservative Investor',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Your primary focus is preserving the value of your savings. You are highly sensitive to market downturns and prefer low-volatility assets. A typical educational allocation for this profile is heavily weighted toward fixed-income assets (like high-quality bonds and certificates of deposit) with minimal exposure to equities.',
    allocation: '80% Bonds & Cash / 20% Stocks',
  },
  Balanced: {
    title: 'Balanced Investor',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    description: 'You seek a middle ground between inflation-beating growth and safety. You are comfortable with moderate price fluctuations in exchange for better long-term returns. A typical educational allocation for this profile splits capital between stocks and fixed-income assets to balance growth and security.',
    allocation: '50% Stocks / 50% Bonds & Cash',
  },
  Growth: {
    title: 'Growth-Focused Investor',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    description: 'You are focused on compounding wealth over long time horizons. You accept that stocks fluctuate wildly in the short term and have the patience to sit through bear markets for superior historical long-term returns. A typical educational allocation for this profile consists almost entirely of equities.',
    allocation: '80% Stocks / 20% Bonds & Cash',
  },
}

export default function InvestorQuiz() {
  const [step, setStep] = useState<'welcome' | 'quiz' | 'result'>('welcome')
  const [currentIdx, setCurrentIdx] = useState(0)
  const [totalScore, setTotalScore] = useState(0)

  const currentQuestion = QUESTIONS[currentIdx]

  const handleStart = () => {
    setStep('quiz')
    setCurrentIdx(0)
    setTotalScore(0)
  }

  const handleAnswerSelect = (score: number) => {
    const nextScore = totalScore + score
    setTotalScore(nextScore)

    if (currentIdx + 1 < QUESTIONS.length) {
      setCurrentIdx(currentIdx + 1)
    } else {
      setStep('result')
    }
  }

  const resultProfile = useMemo(() => {
    if (totalScore <= 8) return PROFILES.Conservative
    if (totalScore <= 12) return PROFILES.Balanced
    return PROFILES.Growth
  }, [totalScore])

  return (
    <div className="max-w-2xl mx-auto px-6 py-12 flex-1 w-full flex flex-col justify-center">
      {/* Title */}
      <div className="border-b border-border pb-6 mb-8">
        <span className="text-[9px] uppercase tracking-widest font-black text-accent bg-accent-soft px-3 py-1 rounded-full border border-accent/15">
          Risk Profiling
        </span>
        <h1 className="text-3xl font-black text-text mt-3">Investor Quiz</h1>
        <p className="text-xs text-text-secondary mt-1">Evaluate your investment style and risk tolerance in 5 simple questions.</p>
      </div>

      {/* WELCOME SCREEN */}
      {step === 'welcome' && (
        <div className="bg-white border-thin rounded-2xl p-8 shadow-sm text-center space-y-6">
          <div className="p-4 bg-accent-soft text-accent rounded-full w-fit mx-auto border-thin">
            <Compass className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-base font-bold text-text">Discover Your Investment Style</h2>
            <p className="text-xs text-text-secondary leading-relaxed max-w-md mx-auto">
              Answer 5 short questions about your goals, time horizon, and reaction to market downturns. 
              We will match you with a general educational risk profile showing typical asset allocation mixes.
            </p>
          </div>
          <button
            onClick={handleStart}
            className="px-6 py-2.5 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 mx-auto"
          >
            Start Quiz
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* QUIZ SCREEN */}
      {step === 'quiz' && currentQuestion && (
        <div className="bg-white border-thin rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] uppercase font-bold text-text-muted">
              <span>Question {currentIdx + 1} of {QUESTIONS.length}</span>
              <span>{Math.round(((currentIdx) / QUESTIONS.length) * 100)}% Complete</span>
            </div>
            <div className="w-full h-1.5 bg-bg-subtle rounded-full overflow-hidden">
              <div 
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${((currentIdx) / QUESTIONS.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Text */}
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-text leading-snug flex gap-2">
              <HelpCircle className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              {currentQuestion.question}
            </h2>
          </div>

          {/* Answer Options */}
          <div className="flex flex-col gap-3">
            {currentQuestion.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswerSelect(opt.score)}
                className="w-full text-left px-5 py-4 border border-border hover:border-accent hover:bg-accent-soft rounded-xl text-xs font-semibold text-text-secondary hover:text-accent transition-all duration-150 shadow-sm"
              >
                {opt.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* RESULT SCREEN */}
      {step === 'result' && (
        <div className="space-y-6">
          <div className="bg-white border-thin rounded-2xl p-8 shadow-sm text-center space-y-6 relative overflow-hidden">
            <div className="p-4 bg-accent-soft text-accent rounded-full w-fit mx-auto border-thin">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className={`text-[9px] uppercase font-black px-3 py-1 rounded-full border ${resultProfile.badge}`}>
                {resultProfile.title}
              </span>
              <h2 className="text-xl font-black text-text pt-2">Your Profile Result</h2>
            </div>

            {/* Description */}
            <p className="text-xs text-text-secondary leading-relaxed font-medium max-w-md mx-auto">
              {resultProfile.description}
            </p>

            {/* Asset Allocation suggestion */}
            <div className="bg-bg-subtle/80 border border-border rounded-xl p-4 max-w-sm mx-auto space-y-1">
              <span className="text-[10px] uppercase font-bold text-text-muted">Illustrative Asset Allocation</span>
              <p className="text-xs font-bold text-text">{resultProfile.allocation}</p>
            </div>

            <button
              onClick={handleStart}
              className="px-5 py-2 bg-text hover:bg-text-secondary text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 mx-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retake Quiz
            </button>
          </div>

          {/* Advisory warning note */}
          <div className="bg-rose-50/50 border border-rose-200/50 rounded-2xl p-5 flex gap-4 items-start">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider">Educational Disclaimer</h4>
              <p className="text-xs text-rose-900 leading-relaxed font-semibold">
                This is a general educational category, not personalized financial advice. 
                Consider speaking with a licensed financial advisor for investment decisions specific to your financial situation.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
