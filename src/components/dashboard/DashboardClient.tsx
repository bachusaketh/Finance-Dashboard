'use client'

import { useState } from 'react'
import { DashboardData } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'
import NetWorthCard from './NetWorthCard'
import AccountsPanel from './AccountsPanel'
import SpendingChart from '../charts/SpendingChart'
import CategoryBreakdown from './CategoryBreakdown'
import TransactionList from './TransactionList'
import BudgetTracker from './BudgetTracker'
import MonthlyTrendChart from '../charts/MonthlyTrendChart'
import PlaidConnect from './PlaidConnect'
import { RefreshCw, Wallet, TrendingDown, TrendingUp, PieChart } from 'lucide-react'

interface Props {
  data: DashboardData
}

export default function DashboardClient({ data }: Props) {
  const [syncing, setSyncing] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'budgets'>('overview')

  const savingsRate = data.monthlyIncome > 0
    ? ((data.monthlyIncome - data.monthlySpending) / data.monthlyIncome) * 100
    : 0

  async function handleSync() {
    setSyncing(true)
    try {
      await fetch('/api/plaid/sync', { method: 'POST' })
      window.location.reload()
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 border-b" style={{ background: 'rgba(10,13,20,0.85)', backdropFilter: 'blur(16px)', borderColor: 'var(--border)' }}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)', boxShadow: '0 0 16px rgba(79,127,255,0.4)' }}>
              <Wallet size={16} className="text-white" />
            </div>
            <span className="font-semibold text-lg tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Finance Dashboard
            </span>
          </div>
          <div className="flex items-center gap-3">
            <PlaidConnect />
            <button
              onClick={handleSync}
              disabled={syncing}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
            >
              <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
              {syncing ? 'Syncing…' : 'Sync'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Top KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            label="Net Worth"
            value={formatCurrency(data.totalBalance - data.totalCredit)}
            sub={`${data.accounts.length} accounts`}
            color="var(--accent)"
            icon={<Wallet size={16} />}
          />
          <KPICard
            label="Monthly Spending"
            value={formatCurrency(data.monthlySpending)}
            sub="This month"
            color="#f97316"
            icon={<TrendingDown size={16} />}
          />
          <KPICard
            label="Monthly Income"
            value={formatCurrency(data.monthlyIncome)}
            sub="This month"
            color="var(--green)"
            icon={<TrendingUp size={16} />}
          />
          <KPICard
            label="Savings Rate"
            value={`${savingsRate > 0 ? savingsRate.toFixed(0) : 0}%`}
            sub={savingsRate > 20 ? '🎯 On track' : savingsRate > 0 ? 'Could be better' : 'Over budget'}
            color={savingsRate > 20 ? 'var(--green)' : savingsRate > 0 ? 'var(--amber)' : 'var(--red)'}
            icon={<PieChart size={16} />}
          />
        </div>

        {/* Tab Nav */}
        <div className="flex gap-1 p-1 rounded-xl w-fit" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          {(['overview', 'transactions', 'budgets'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all"
              style={{
                background: activeTab === tab ? 'var(--bg-elevated)' : 'transparent',
                color: activeTab === tab ? 'var(--text-primary)' : 'var(--text-secondary)',
                border: activeTab === tab ? '1px solid var(--border-light)' : '1px solid transparent',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Main content - 2 cols */}
              <div className="lg:col-span-2 space-y-6">
                <MonthlyTrendChart data={data.monthlyTrend} />
                <SpendingChart data={data.spendingByCategory} />
              </div>
              {/* Sidebar - 1 col */}
              <div className="space-y-6">
                <AccountsPanel accounts={data.accounts} totalBalance={data.totalBalance} totalCredit={data.totalCredit} />
                <CategoryBreakdown categories={data.spendingByCategory} />
              </div>
            </div>
            {/* Recent Transactions */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-base" style={{ color: 'var(--text-primary)' }}>Recent Transactions</h2>
                <button onClick={() => setActiveTab('transactions')} className="text-sm" style={{ color: 'var(--accent)' }}>View all →</button>
              </div>
              <TransactionList transactions={data.recentTransactions} compact />
            </div>
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div className="animate-fade-in card p-6">
            <h2 className="font-semibold text-base mb-6" style={{ color: 'var(--text-primary)' }}>All Transactions</h2>
            <TransactionListFull />
          </div>
        )}

        {/* Budgets Tab */}
        {activeTab === 'budgets' && (
          <div className="animate-fade-in">
            <BudgetTracker budgets={data.budgets} spendingByCategory={data.spendingByCategory} />
          </div>
        )}
      </main>
    </div>
  )
}

function KPICard({ label, value, sub, color, icon }: {
  label: string; value: string; sub: string; color: string; icon: React.ReactNode
}) {
  return (
    <div className="card p-5 space-y-3 hover:border-opacity-60 transition-all" style={{ borderColor: 'var(--border)' }}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{label}</span>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${color}20`, color }}>
          {icon}
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>{value}</div>
        <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{sub}</div>
      </div>
    </div>
  )
}

function TransactionListFull() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ total: 0, pages: 1 })

  const CATEGORIES = [
    'all', 'Food and Drink', 'Shopping', 'Entertainment',
    'Transportation', 'Healthcare', 'Travel', 'Utilities', 'Income',
  ]

  async function fetchTransactions() {
    setLoading(true)
    const params = new URLSearchParams({
      page: String(page),
      limit: '25',
      months: '3',
      ...(search && { search }),
      ...(category !== 'all' && { category }),
    })
    const res = await fetch(`/api/transactions?${params}`)
    const data = await res.json()
    setTransactions(data.transactions || [])
    setPagination(data.pagination || { total: 0, pages: 1 })
    setLoading(false)
  }

  useState(() => { fetchTransactions() })

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search transactions…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
          onKeyDown={e => e.key === 'Enter' && fetchTransactions()}
          className="px-4 py-2 rounded-lg text-sm flex-1 min-w-[200px] outline-none focus:ring-1"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)', ringColor: 'var(--accent)' }}
        />
        <select
          value={category}
          onChange={e => { setCategory(e.target.value); setPage(1); setTimeout(fetchTransactions, 50) }}
          className="px-4 py-2 rounded-lg text-sm outline-none"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
        >
          {CATEGORIES.map(c => <option key={c} value={c}>{c === 'all' ? 'All categories' : c}</option>)}
        </select>
        <button onClick={fetchTransactions} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ background: 'var(--accent)', color: 'white' }}>
          Search
        </button>
      </div>
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{pagination.total} transactions</p>
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-12" />)}
        </div>
      ) : (
        <TransactionList transactions={transactions} />
      )}
      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <button disabled={page === 1} onClick={() => { setPage(p => p - 1); fetchTransactions() }}
            className="px-3 py-1 rounded text-sm disabled:opacity-40" style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
            ← Prev
          </button>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Page {page} of {pagination.pages}</span>
          <button disabled={page === pagination.pages} onClick={() => { setPage(p => p + 1); fetchTransactions() }}
            className="px-3 py-1 rounded text-sm disabled:opacity-40" style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
            Next →
          </button>
        </div>
      )}
    </div>
  )
}
