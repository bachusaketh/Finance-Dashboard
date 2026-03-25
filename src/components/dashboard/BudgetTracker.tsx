'use client'

import { BudgetWithSpending, SpendingByCategory } from '@/types'
import { formatCurrency } from '@/lib/utils'
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/plaid'
import { AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react'

interface Props {
  budgets: BudgetWithSpending[]
  spendingByCategory: SpendingByCategory[]
}

export default function BudgetTracker({ budgets, spendingByCategory }: Props) {
  const totalBudgeted = budgets.reduce((s, b) => s + b.amount, 0)
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0)
  const overBudget = budgets.filter(b => b.percentage > 100).length

  return (
    <div className="space-y-6">
      {/* Summary row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-5">
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Total Budgeted</p>
          <p className="text-2xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>{formatCurrency(totalBudgeted)}</p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>This month</p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Total Spent</p>
          <p className="text-2xl font-bold tabular-nums" style={{ color: totalSpent > totalBudgeted ? 'var(--red)' : 'var(--text-primary)' }}>
            {formatCurrency(totalSpent)}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {totalBudgeted > 0 ? `${((totalSpent / totalBudgeted) * 100).toFixed(0)}% used` : '—'}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Over Budget</p>
          <p className="text-2xl font-bold tabular-nums" style={{ color: overBudget > 0 ? 'var(--red)' : 'var(--green)' }}>
            {overBudget}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {overBudget > 0 ? 'categories exceeded' : 'All within budget 🎉'}
          </p>
        </div>
      </div>

      {/* Budget cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {budgets.map(budget => {
          const color = CATEGORY_COLORS[budget.category] || '#94a3b8'
          const icon = CATEGORY_ICONS[budget.category] || '📦'
          const pct = Math.min(budget.percentage, 100)
          const isOver = budget.percentage > 100
          const isWarning = budget.percentage > 80 && budget.percentage <= 100

          return (
            <div key={budget.id} className="card p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                    style={{ background: `${color}18` }}>
                    {icon}
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{budget.category}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Monthly budget</p>
                  </div>
                </div>
                <div>
                  {isOver ? (
                    <AlertTriangle size={16} style={{ color: 'var(--red)' }} />
                  ) : isWarning ? (
                    <TrendingUp size={16} style={{ color: 'var(--amber)' }} />
                  ) : (
                    <CheckCircle size={16} style={{ color: 'var(--green)' }} />
                  )}
                </div>
              </div>

              {/* Progress */}
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {formatCurrency(budget.spent)} spent
                  </span>
                  <span className="text-xs font-medium tabular-nums"
                    style={{ color: isOver ? 'var(--red)' : isWarning ? 'var(--amber)' : 'var(--text-secondary)' }}>
                    {budget.percentage.toFixed(0)}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${pct}%`,
                      background: isOver ? 'var(--red)' : isWarning ? 'var(--amber)' : color,
                    }}
                  />
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {isOver
                      ? <span style={{ color: 'var(--red)' }}>Over by {formatCurrency(Math.abs(budget.remaining))}</span>
                      : <span style={{ color: 'var(--green)' }}>{formatCurrency(budget.remaining)} left</span>
                    }
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    of {formatCurrency(budget.amount)}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
