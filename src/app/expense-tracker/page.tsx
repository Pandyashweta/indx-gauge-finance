'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Plus, Trash2, Calendar, Tag, AlertCircle, TrendingUp, DollarSign } from 'lucide-react'

// Expense type definition
interface Expense {
  id: string
  amount: number
  category: string
  date: string
  note: string
}

const CATEGORIES = ['Housing', 'Food', 'Transport', 'Subscriptions', 'Other']
const COLORS = ['#0e7c86', '#14181c', '#4b5560', '#9aa5ad', '#e2e7ea']

// Mock initial data to populate the charts for a great first-time experience
const MOCK_EXPENSES: Expense[] = [
  { id: '1', amount: 1200, category: 'Housing', date: '2026-07-01', note: 'Monthly Rent' },
  { id: '2', amount: 350, category: 'Food', date: '2026-07-05', note: 'Weekly Groceries' },
  { id: '3', amount: 150, category: 'Transport', date: '2026-07-10', note: 'Gas fill' },
  { id: '4', amount: 45, category: 'Subscriptions', date: '2026-07-15', note: 'Netflix & Spotify' },
  { id: '5', amount: 200, category: 'Other', date: '2026-07-18', note: 'Weekend dinner' },
  { id: '6', amount: 1200, category: 'Housing', date: '2026-06-01', note: 'Monthly Rent' },
  { id: '7', amount: 420, category: 'Food', date: '2026-06-08', note: 'Groceries' },
  { id: '8', amount: 120, category: 'Transport', date: '2026-06-12', note: 'Train ticket' },
  { id: '9', amount: 45, category: 'Subscriptions', date: '2026-06-15', note: 'Netflix & Spotify' },
]

export default function ExpenseTracker() {
  const [mounted, setMounted] = useState(false)
  const [expenses, setExpenses] = useState<Expense[]>([])
  
  // Form inputs
  const [amount, setAmount] = useState<string>('')
  const [category, setCategory] = useState<string>('Food')
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [note, setNote] = useState<string>('')

  // Load and save state
  useEffect(() => {
    setMounted(true)
    const stored = window.localStorage.getItem('fincue_expenses')
    if (stored) {
      try {
        setExpenses(JSON.parse(stored))
      } catch (e) {
        setExpenses(MOCK_EXPENSES)
      }
    } else {
      setExpenses(MOCK_EXPENSES)
      window.localStorage.setItem('fincue_expenses', JSON.stringify(MOCK_EXPENSES))
    }
  }, [])

  const saveExpenses = (updatedList: Expense[]) => {
    setExpenses(updatedList)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('fincue_expenses', JSON.stringify(updatedList))
    }
  }

  // Get list of unique months for dropdown
  const monthsList = useMemo(() => {
    const months = expenses.map(e => e.date.substring(0, 7)) // YYYY-MM
    const uniqueMonths = Array.from(new Set(months)).sort((a, b) => b.localeCompare(a))
    // Fallback if empty
    return uniqueMonths.length > 0 ? uniqueMonths : [new Date().toISOString().substring(0, 7)]
  }, [expenses])

  const [selectedMonth, setSelectedMonth] = useState<string>('')

  // Set default selected month once mounted
  useEffect(() => {
    if (monthsList.length > 0 && !selectedMonth) {
      setSelectedMonth(monthsList[0])
    }
  }, [monthsList, selectedMonth])

  // Filter expenses for selected month
  const monthlyExpenses = useMemo(() => {
    return expenses
      .filter((e) => e.date.startsWith(selectedMonth))
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [expenses, selectedMonth])

  // Calculate monthly total
  const monthlyTotal = useMemo(() => {
    return monthlyExpenses.reduce((sum, e) => sum + e.amount, 0)
  }, [monthlyExpenses])

  // Month-by-month historical data for line chart
  const historyChartData = useMemo(() => {
    const map: Record<string, number> = {}
    
    // Sort months chronologically
    const sortedMonths = [...monthsList].reverse()
    
    sortedMonths.forEach(m => {
      map[m] = 0
    })
    
    expenses.forEach((e) => {
      const m = e.date.substring(0, 7)
      if (map[m] !== undefined) {
        map[m] += e.amount
      } else {
        map[m] = e.amount
      }
    })

    return Object.entries(map).map(([month, total]) => {
      const [year, mo] = month.split('-')
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const label = `${monthNames[parseInt(mo) - 1]} ${year.substring(2)}`
      return { month, label, total }
    })
  }, [expenses, monthsList])

  // Category Pie Chart data
  const categoryChartData = useMemo(() => {
    const map: Record<string, number> = {}
    CATEGORIES.forEach((cat) => {
      map[cat] = 0
    })
    monthlyExpenses.forEach((e) => {
      if (map[e.category] !== undefined) {
        map[e.category] += e.amount
      }
    })
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .filter((item) => item.value > 0)
  }, [monthlyExpenses])

  // Handlers
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault()
    const amtNum = parseFloat(amount)
    if (isNaN(amtNum) || amtNum <= 0) return

    const newExpense: Expense = {
      id: Math.random().toString(36).substring(2, 9),
      amount: amtNum,
      category,
      date,
      note: note.trim() || `${category} Expense`,
    }

    const updated = [newExpense, ...expenses]
    saveExpenses(updated)

    // Clear form
    setAmount('')
    setNote('')

    // Set selected month to the added expense's month
    const addedMonth = date.substring(0, 7)
    setSelectedMonth(addedMonth)
  }

  const handleDeleteExpense = (id: string) => {
    const updated = expenses.filter((e) => e.id !== id)
    saveExpenses(updated)
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 flex-1 w-full space-y-8">
      {/* Title */}
      <div className="border-b border-border pb-6">
        <span className="text-[9px] uppercase tracking-widest font-black text-accent bg-accent-soft px-3 py-1 rounded-full border border-accent/15">
          Local Ledger
        </span>
        <h1 className="text-3xl font-black text-text mt-3">Expense Tracker</h1>
        <p className="text-xs text-text-secondary mt-1">Log your day-to-day spending. Everything is saved locally in your browser.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT COLUMN: Add Form & List */}
        <div className="lg:col-span-1 space-y-6">
          {/* Add Form */}
          <form onSubmit={handleAddExpense} className="bg-white border-thin rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-text border-b border-border pb-3 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-accent" />
              Add Expense
            </h2>

            {/* Amount */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-text-secondary">Amount</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted text-xs">$</span>
                <input
                  type="number"
                  required
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-7 pr-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text tabular-nums"
                />
              </div>
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-text-secondary">Category</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                  <Tag className="w-3.5 h-3.5" />
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text bg-white"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-text-secondary">Date</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                  <Calendar className="w-3.5 h-3.5" />
                </span>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text"
                />
              </div>
            </div>

            {/* Note */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-text-secondary">Note / Description</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Weekly supermarket trip"
                className="w-full px-4 py-2 border border-border focus:border-accent focus:outline-none rounded-xl text-xs text-text"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-accent hover:bg-accent-hover text-white text-xs font-bold rounded-xl transition-all shadow-sm"
            >
              Add Entry
            </button>
          </form>

          {/* Logged Expenses List */}
          <div className="bg-white border-thin rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-sm font-bold text-text">Logged Expenses</h2>
              {/* Local Month Selector */}
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="text-[10px] font-bold text-accent border border-border rounded-lg px-2 py-1 focus:outline-none focus:border-accent bg-white"
              >
                {monthsList.map(m => {
                  const [y, mo] = m.split('-')
                  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                  const label = `${monthNames[parseInt(mo) - 1]} ${y}`
                  return <option key={m} value={m}>{label}</option>
                })}
              </select>
            </div>

            {/* List */}
            {monthlyExpenses.length > 0 ? (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {monthlyExpenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex justify-between items-center p-3 bg-bg-subtle/50 border border-border/60 hover:border-border rounded-xl group transition-all"
                  >
                    <div className="space-y-0.5 max-w-[70%]">
                      <div className="text-[10px] font-bold text-text-secondary flex items-center gap-1.5">
                        <span className="bg-white px-1.5 py-0.5 rounded border border-border text-[9px] font-extrabold uppercase text-text-muted">
                          {exp.category}
                        </span>
                        <span className="text-text-muted font-semibold">{exp.date.split('-')[2]}th</span>
                      </div>
                      <p className="text-xs font-bold text-text truncate">{exp.note}</p>
                    </div>
                    <div className="flex items-center gap-2 font-semibold">
                      <span className="text-xs text-text tabular-nums font-bold">
                        ${exp.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="text-text-muted hover:text-loss opacity-0 group-hover:opacity-100 transition-all p-1 hover:bg-white rounded-lg border border-transparent hover:border-border"
                        aria-label="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-text-muted text-xs">
                No logged items for this month.
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Charts & Analytics */}
        <div className="lg:col-span-2 space-y-6">
          {/* Monthly Total */}
          <div className="bg-white border-thin rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-text-muted">
                Selected Month Spending
              </span>
              <p className="text-3xl font-black text-text tabular-nums">
                ${monthlyTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-4 bg-accent-soft text-accent rounded-2xl border-thin">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>

          {/* Category Pie Chart */}
          <div className="bg-white border-thin rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text border-b border-border pb-3">
              Spending by Category
            </h3>
            <div className="h-64 w-full flex items-center justify-center">
              {mounted && categoryChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryChartData.map((entry, index) => (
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
                      wrapperStyle={{ fontSize: '10px', fontWeight: '600' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-xs text-text-muted">
                  No data available for this month.
                </div>
              )}
            </div>
          </div>

          {/* Historical Trend Line Chart */}
          <div className="bg-white border-thin rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text flex items-center gap-1.5 border-b border-border pb-3">
              <TrendingUp className="w-4 h-4 text-accent" />
              Monthly Spending Trend
            </h3>
            <div className="h-64 w-full">
              {mounted && historyChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={historyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="label" stroke="#9aa5ad" fontSize={9} />
                    <YAxis stroke="#9aa5ad" fontSize={9} tickFormatter={(val) => `$${val}`} />
                    <Tooltip 
                      formatter={(value: any) => [`$${value.toLocaleString()}`, 'Total Spent']}
                      contentStyle={{ background: '#14181c', color: '#fff', borderRadius: '8px', fontSize: '10px' }}
                    />
                    <Line type="monotone" dataKey="total" stroke="#0e7c86" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-text-muted">
                  Gathering spending timeline...
                </div>
              )}
            </div>
          </div>

          {/* Security / Privacy callout */}
          <div className="bg-bg-subtle border-thin rounded-2xl p-5 flex gap-4 items-start">
            <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-text uppercase tracking-wider">Browser Storage & Privacy</h4>
              <p className="text-xs text-text-secondary leading-relaxed font-semibold">
                Your data is stored only in this browser and is not sent anywhere. 
                Clearing your browser cache or cookies will erase your logged history. 
                If you wish to back up your entries, copy them before clearing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
