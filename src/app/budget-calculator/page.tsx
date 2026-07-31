'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { DollarSign, Landmark, PiggyBank, PieChart as ChartIcon, ShieldAlert } from 'lucide-react'

// Color scheme matching our design tokens
const COLORS = ['#0e7c86', '#14181c', '#4b5560', '#9aa5ad', '#e2e7ea']

export default function BudgetCalculator() {
  const [mounted, setMounted] = useState(false)
  const [income, setIncome] = useState<number>(5000)
  
  // Expenses state
  const [housing, setHousing] = useState<number>(1500)
  const [food, setFood] = useState<number>(600)
  const [transport, setTransport] = useState<number>(400)
  const [subscriptions, setSubscriptions] = useState<number>(100)
  const [other, setOther] = useState<number>(500)

  // Prevent SSR chart hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  // Calculate totals
  const totalExpenses = useMemo(() => {
    return housing + food + transport + subscriptions + other
  }, [housing, food, transport, subscriptions, other])

  const leftOver = useMemo(() => {
    return Math.max(0, income - totalExpenses)
  }, [income, totalExpenses])

  const savingsRate = useMemo(() => {
    if (income <= 0) return 0
    return Math.round((leftOver / income) * 100)
  }, [income, leftOver])

  // Chart Data
  const chartData = useMemo(() => {
    return [
      { name: 'Housing', value: housing },
      { name: 'Food', value: food },
      { name: 'Transport', value: transport },
      { name: 'Subscriptions', value: subscriptions },
      { name: 'Other', value: other },
    ].filter(item => item.value > 0)
  }, [housing, food, transport, subscriptions, other])

  // Rule-based text tip
  const savingsTip = useMemo(() => {
    if (income <= 0) return 'Please enter a valid monthly income.'
    if (totalExpenses > income) {
      return 'Warning: Your expenses exceed your monthly income. Review your discretionary spending (subscriptions, other) immediately.'
    }
    if (savingsRate < 10) {
      return 'Consider reviewing your largest expense category. A savings rate below 10% makes it difficult to build an emergency fund.'
    }
    if (savingsRate < 20) {
      return "You're saving at a decent rate, but consider trying to optimize small expenses to reach the 20% savings threshold."
    }
    return "Excellent! You're saving at a healthy rate (20%+). Consider investing your surplus funds to benefit from compound interest."
  }, [income, totalExpenses, savingsRate])

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 flex-1 w-full space-y-8">
      {/* Title */}
      <div className="border-b border-border pb-6">
        <span className="text-[9px] uppercase tracking-widest font-black text-accent bg-accent-soft px-3 py-1 rounded-full border border-accent/15">
          Budgeting Sandbox
        </span>
        <h1 className="text-3xl font-black text-text mt-3">Budget Calculator</h1>
        <p className="text-xs text-text-secondary mt-1">Visualize your expense structure and evaluate your savings rate.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* INPUTS COLUMN */}
        <div className="lg:col-span-1 bg-white border-thin rounded-2xl p-6 shadow-sm space-y-5 h-fit">
          <h2 className="text-sm font-bold text-text border-b border-border pb-3 flex items-center gap-2">
            <Landmark className="w-4 h-4 text-accent" />
            Income & Expenses
          </h2>

          {/* Monthly Income */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-text-secondary flex justify-between">
              <span>Monthly Income</span>
              <span className="text-accent font-semibold">${income.toLocaleString()}</span>
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted text-xs">$</span>
              <input
                type="number"
                value={income || ''}
                onChange={(e) => setIncome(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full pl-7 pr-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text tabular-nums"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-border space-y-4">
            <h3 className="text-xs font-bold text-text-secondary">Expense Categories</h3>

            {/* Housing */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary flex justify-between">
                <span>Housing (Rent / Mortgage)</span>
                <span className="text-text font-bold">${housing.toLocaleString()}</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted text-xs">$</span>
                <input
                  type="number"
                  value={housing || ''}
                  onChange={(e) => setHousing(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full pl-7 pr-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text tabular-nums"
                />
              </div>
            </div>

            {/* Food */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary flex justify-between">
                <span>Food & Groceries</span>
                <span className="text-text font-bold">${food.toLocaleString()}</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted text-xs">$</span>
                <input
                  type="number"
                  value={food || ''}
                  onChange={(e) => setFood(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full pl-7 pr-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text tabular-nums"
                />
              </div>
            </div>

            {/* Transport */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary flex justify-between">
                <span>Transport & Fuel</span>
                <span className="text-text font-bold">${transport.toLocaleString()}</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted text-xs">$</span>
                <input
                  type="number"
                  value={transport || ''}
                  onChange={(e) => setTransport(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full pl-7 pr-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text tabular-nums"
                />
              </div>
            </div>

            {/* Subscriptions */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary flex justify-between">
                <span>Subscriptions & Utilities</span>
                <span className="text-text font-bold">${subscriptions.toLocaleString()}</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted text-xs">$</span>
                <input
                  type="number"
                  value={subscriptions || ''}
                  onChange={(e) => setSubscriptions(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full pl-7 pr-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text tabular-nums"
                />
              </div>
            </div>

            {/* Other */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary flex justify-between">
                <span>Other Spending</span>
                <span className="text-text font-bold">${other.toLocaleString()}</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted text-xs">$</span>
                <input
                  type="number"
                  value={other || ''}
                  onChange={(e) => setOther(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full pl-7 pr-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text tabular-nums"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RESULTS COLUMN */}
        <div className="lg:col-span-2 space-y-6">
          {/* Result cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Expenses Card */}
            <div className="bg-white border-thin rounded-2xl p-5 shadow-sm space-y-2">
              <div className="flex justify-between items-center text-text-muted">
                <span className="text-[10px] uppercase font-bold tracking-wider">Total Expenses</span>
                <DollarSign className="w-4 h-4 text-text-secondary" />
              </div>
              <p className="text-xl font-bold text-text tabular-nums">
                ${totalExpenses.toLocaleString()}
              </p>
            </div>

            {/* Cash Left Over Card */}
            <div className="bg-white border-thin rounded-2xl p-5 shadow-sm space-y-2">
              <div className="flex justify-between items-center text-text-muted">
                <span className="text-[10px] uppercase font-bold tracking-wider">Amount Left Over</span>
                <Landmark className="w-4 h-4 text-text-secondary" />
              </div>
              <p className="text-xl font-bold text-text tabular-nums">
                ${leftOver.toLocaleString()}
              </p>
            </div>

            {/* Savings Rate Card */}
            <div className="bg-white border-thin rounded-2xl p-5 shadow-sm space-y-2">
              <div className="flex justify-between items-center text-text-muted">
                <span className="text-[10px] uppercase font-bold tracking-wider">Savings Rate</span>
                <PiggyBank className="w-4 h-4 text-accent" />
              </div>
              <p className="text-xl font-bold text-accent tabular-nums">
                {savingsRate}%
              </p>
            </div>
          </div>

          {/* Chart block */}
          <div className="bg-white border-thin rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text flex items-center gap-1.5 border-b border-border pb-3">
              <ChartIcon className="w-4 h-4 text-accent" />
              Expense Breakdown
            </h3>

            <div className="h-64 w-full flex items-center justify-center">
              {mounted && chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: any) => [`$${value.toLocaleString()}`, 'Amount']}
                      contentStyle={{ background: '#14181c', color: '#fff', borderRadius: '8px', fontSize: '10px' }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36} 
                      iconSize={8} 
                      wrapperStyle={{ fontSize: '11px', fontWeight: '600' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-xs text-text-muted">
                  No data entered. Fill in some expenses to view breakdown chart.
                </div>
              )}
            </div>
          </div>

          {/* Advice card */}
          <div className="bg-accent-soft/30 border border-accent/20 rounded-2xl p-5 flex gap-4 items-start">
            <ShieldAlert className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-text uppercase tracking-wider">Analysis & Recommendation</h4>
              <p className="text-xs text-text-secondary leading-relaxed font-semibold">
                {savingsTip}
              </p>
            </div>
          </div>

          {/* Disclaimer Note */}
          <div className="text-[10px] text-text-muted text-center pt-2 italic">
            Disclaimer: This is a simple estimate tool, not personalized financial advice.
          </div>
        </div>
      </div>
    </div>
  )
}
