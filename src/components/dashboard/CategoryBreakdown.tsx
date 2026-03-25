'use client'

import { SpendingByCategory } from '@/types'
import { formatCurrency } from '@/lib/utils'

interface Props {
  categories: SpendingByCategory[]
}

export default function CategoryBreakdown({ categories }: Props) {
  const top = categories.slice(0, 6)

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Category Breakdown</h3>
      <div className="space-y-3">
        {top.map(cat => (
          <div key={cat.category}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-sm">{cat.icon}</span>
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{cat.category}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {cat.percentage.toFixed(0)}%
                </span>
                <span className="text-sm font-medium tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {formatCurrency(cat.total)}
                </span>
              </div>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${Math.min(cat.percentage, 100)}%`, background: cat.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
