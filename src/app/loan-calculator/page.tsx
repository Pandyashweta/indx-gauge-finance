'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Landmark, Calendar, Percent, Landmark as BankIcon, BarChart2 } from 'lucide-react'

export default function LoanCalculator() {
  const [mounted, setMounted] = useState(false)
  const [loanAmount, setLoanAmount] = useState<number>(100000)
  const [interestRate, setInterestRate] = useState<number>(6.5)
  const [tenure, setTenure] = useState<number>(15)
  const [tenureType, setTenureType] = useState<'years' | 'months'>('years')

  useEffect(() => {
    setMounted(true)
  }, [])

  // Calculate EMI details
  const calculation = useMemo(() => {
    const P = loanAmount
    const annualR = interestRate
    const n = tenureType === 'years' ? tenure * 12 : tenure

    if (P <= 0 || annualR <= 0 || n <= 0) {
      return { emi: 0, totalInterest: 0, totalPayable: 0, schedule: [] }
    }

    const r = annualR / 12 / 100
    // EMI Formula: P * r * (1+r)^n / ((1+r)^n - 1)
    const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
    const totalPayable = emi * n
    const totalInterest = totalPayable - P

    // Generate month-by-month and year-by-year schedule
    const schedule = []
    let balance = P
    let accumulatedInterest = 0
    let accumulatedPrincipal = 0

    for (let month = 1; month <= n; month++) {
      const interestPaid = balance * r
      const principalPaid = emi - interestPaid
      balance = Math.max(0, balance - principalPaid)
      accumulatedInterest += interestPaid
      accumulatedPrincipal += principalPaid

      schedule.push({
        month,
        year: Math.ceil(month / 12),
        principalPaid: parseFloat(principalPaid.toFixed(2)),
        interestPaid: parseFloat(interestPaid.toFixed(2)),
        accumulatedPrincipal: parseFloat(accumulatedPrincipal.toFixed(2)),
        accumulatedInterest: parseFloat(accumulatedInterest.toFixed(2)),
        remainingBalance: parseFloat(balance.toFixed(2)),
      })
    }

    return {
      emi: parseFloat(emi.toFixed(2)),
      totalInterest: parseFloat(totalInterest.toFixed(2)),
      totalPayable: parseFloat(totalPayable.toFixed(2)),
      schedule,
    }
  }, [loanAmount, interestRate, tenure, tenureType])

  // Aggregate year-by-year schedule for the table
  const yearlySchedule = useMemo(() => {
    if (calculation.schedule.length === 0) return []

    const yearly: any[] = []
    const totalMonths = calculation.schedule.length
    const maxYears = Math.ceil(totalMonths / 12)

    for (let y = 1; y <= maxYears; y++) {
      const yearMonths = calculation.schedule.filter((item) => item.year === y)
      if (yearMonths.length === 0) continue

      const lastMonth = yearMonths[yearMonths.length - 1]
      const yearPrincipal = yearMonths.reduce((sum, item) => sum + item.principalPaid, 0)
      const yearInterest = yearMonths.reduce((sum, item) => sum + item.interestPaid, 0)

      yearly.push({
        year: y,
        principalPaid: parseFloat(yearPrincipal.toFixed(2)),
        interestPaid: parseFloat(yearInterest.toFixed(2)),
        remainingBalance: lastMonth.remainingBalance,
      })
    }

    return yearly
  }, [calculation.schedule])

  // Chart data: sample down to 10 points or years to keep chart readable
  const chartData = useMemo(() => {
    if (calculation.schedule.length === 0) return []
    // Use year aggregates for chart if tenure is long, otherwise months
    if (tenureType === 'years' && tenure > 5) {
      return yearlySchedule.map((item) => ({
        label: `Year ${item.year}`,
        'Principal Paid': item.principalPaid,
        'Interest Paid': item.interestPaid,
        'Balance': item.remainingBalance,
      }))
    }
    
    // Sample every N months if schedule is large
    const step = Math.max(1, Math.ceil(calculation.schedule.length / 12))
    return calculation.schedule
      .filter((_, idx) => idx % step === 0 || idx === calculation.schedule.length - 1)
      .map((item) => ({
        label: `M ${item.month}`,
        'Principal Paid': item.accumulatedPrincipal,
        'Interest Paid': item.accumulatedInterest,
        'Balance': item.remainingBalance,
      }))
  }, [calculation.schedule, yearlySchedule, tenure, tenureType])

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 flex-1 w-full space-y-8">
      {/* Title */}
      <div className="border-b border-border pb-6">
        <span className="text-[9px] uppercase tracking-widest font-black text-accent bg-accent-soft px-3 py-1 rounded-full border border-accent/15">
          Calculations & Schedules
        </span>
        <h1 className="text-3xl font-black text-text mt-3">Loan/EMI Calculator</h1>
        <p className="text-xs text-text-secondary mt-1">Determine your Equated Monthly Installment (EMI) and view amortization repayments.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* INPUTS COLUMN */}
        <div className="lg:col-span-1 bg-white border-thin rounded-2xl p-6 shadow-sm space-y-5 h-fit">
          <h2 className="text-sm font-bold text-text border-b border-border pb-3 flex items-center gap-2">
            <BankIcon className="w-4 h-4 text-accent" />
            Loan Details
          </h2>

          {/* Amount */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-text-secondary flex justify-between">
              <span>Loan Amount</span>
              <span className="text-accent font-semibold">${loanAmount.toLocaleString()}</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted text-xs">$</span>
              <input
                type="number"
                value={loanAmount || ''}
                onChange={(e) => setLoanAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full pl-7 pr-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text tabular-nums"
              />
            </div>
          </div>

          {/* Interest */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-text-secondary flex justify-between">
              <span>Interest Rate (Annual)</span>
              <span className="text-text font-bold">{interestRate}%</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted text-xs">%</span>
              <input
                type="number"
                step="0.1"
                value={interestRate || ''}
                onChange={(e) => setInterestRate(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full pl-7 pr-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text tabular-nums"
              />
            </div>
          </div>

          {/* Tenure */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-text-secondary flex justify-between">
              <span>Tenure ({tenureType})</span>
              <span className="text-text font-bold">{tenure}</span>
            </label>
            <div className="flex gap-2">
              <div className="relative flex-grow">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted text-xs">
                  <Calendar className="w-3.5 h-3.5" />
                </span>
                <input
                  type="number"
                  value={tenure || ''}
                  onChange={(e) => setTenure(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full pl-9 pr-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text tabular-nums"
                />
              </div>
              <div className="flex bg-bg-subtle p-1 rounded-xl border border-border shrink-0">
                <button
                  onClick={() => setTenureType('years')}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all ${tenureType === 'years' ? 'bg-white text-accent shadow-sm' : 'text-text-secondary hover:text-text'}`}
                >
                  Yr
                </button>
                <button
                  onClick={() => setTenureType('months')}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all ${tenureType === 'months' ? 'bg-white text-accent shadow-sm' : 'text-text-secondary hover:text-text'}`}
                >
                  Mo
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RESULTS COLUMN */}
        <div className="lg:col-span-2 space-y-6">
          {/* Result Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Monthly EMI Card */}
            <div className="bg-white border-thin rounded-2xl p-5 shadow-sm space-y-2">
              <div className="text-[10px] uppercase font-bold tracking-wider text-text-muted">Monthly EMI Payment</div>
              <p className="text-xl font-bold text-accent tabular-nums">
                ${calculation.emi.toLocaleString()}
              </p>
            </div>

            {/* Interest Card */}
            <div className="bg-white border-thin rounded-2xl p-5 shadow-sm space-y-2">
              <div className="text-[10px] uppercase font-bold tracking-wider text-text-muted">Total Interest Cost</div>
              <p className="text-xl font-bold text-text-secondary tabular-nums">
                ${calculation.totalInterest.toLocaleString()}
              </p>
            </div>

            {/* Total Payable Card */}
            <div className="bg-white border-thin rounded-2xl p-5 shadow-sm space-y-2">
              <div className="text-[10px] uppercase font-bold tracking-wider text-text-muted">Total Repayment Cost</div>
              <p className="text-xl font-bold text-text tabular-nums">
                ${calculation.totalPayable.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Amortization Chart */}
          <div className="bg-white border-thin rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text flex items-center gap-1.5 border-b border-border pb-3">
              <BarChart2 className="w-4 h-4 text-accent" />
              Repayment Amortization Curve
            </h3>

            <div className="h-64 w-full">
              {mounted && chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0e7c86" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#0e7c86" stopOpacity={0.01} />
                      </linearGradient>
                      <linearGradient id="colorPrincipal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#14181c" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#14181c" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="label" stroke="#9aa5ad" fontSize={9} />
                    <YAxis stroke="#9aa5ad" fontSize={9} tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} />
                    <Tooltip 
                      formatter={(value: any) => [`$${value.toLocaleString()}`, '']}
                      contentStyle={{ background: '#14181c', color: '#fff', borderRadius: '8px', fontSize: '10px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', fontWeight: '600' }} />
                    <Area type="monotone" dataKey="Balance" stroke="#0e7c86" strokeWidth={2} fillOpacity={1} fill="url(#colorBalance)" />
                    <Area type="monotone" dataKey="Principal Paid" stroke="#14181c" strokeWidth={1.5} fillOpacity={1} fill="url(#colorPrincipal)" />
                    <Area type="monotone" dataKey="Interest Paid" stroke="#9aa5ad" strokeWidth={1} fillOpacity={0} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-text-muted">
                  Gathering repayment data...
                </div>
              )}
            </div>
          </div>

          {/* Year-by-Year Table */}
          {yearlySchedule.length > 0 && (
            <div className="bg-white border-thin rounded-2xl p-6 shadow-sm space-y-4 overflow-hidden">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text pb-3 border-b border-border">
                Yearly Repayment Schedule
              </h3>
              <div className="overflow-x-auto max-h-72">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border font-bold text-text-secondary text-[10px] uppercase">
                      <th className="py-2.5">Year</th>
                      <th className="py-2.5 text-right">Principal Paid</th>
                      <th className="py-2.5 text-right">Interest Paid</th>
                      <th className="py-2.5 text-right">Remaining Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 font-semibold text-text-secondary tabular-nums">
                    {yearlySchedule.map((row) => (
                      <tr key={row.year} className="hover:bg-bg-subtle/50 transition-colors">
                        <td className="py-2.5 text-text">Year {row.year}</td>
                        <td className="py-2.5 text-right">${row.principalPaid.toLocaleString()}</td>
                        <td className="py-2.5 text-right">${row.interestPaid.toLocaleString()}</td>
                        <td className="py-2.5 text-right text-accent font-bold">${row.remainingBalance.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Disclaimer Note */}
          <div className="text-[10px] text-text-muted text-center pt-2 italic">
            Disclaimer: Estimate only — actual loan terms vary by lender.
          </div>
        </div>
      </div>
    </div>
  )
}
