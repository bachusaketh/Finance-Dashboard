'use client'

import { formatCurrency, formatDateShort } from '@/lib/utils'
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/plaid'
import { Clock } from 'lucide-react'

interface Transaction {
  id: string
  amount: number
  date: string | Date
  name: string
  merchantName: string | null
  category: string | null
  pending: boolean
  account: { name: string; type: string; mask: string | null }
}

interface Props {
  transactions: Transaction[]
  compact?: boolean
}

export default function TransactionList({ transactions, compact = false }: Props) {
  if (!transactions.length) {
    return (
      <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
        <p className="text-sm">No transactions found</p>
      </div>
    )
  }

  return (
    <div>
      {transactions.map(tx => {
        const isIncome = tx.amount < 0
        const category = tx.category || 'Other'
        const color = CATEGORY_COLORS[category] || CATEGORY_COLORS['Other']
        const icon = CATEGORY_ICONS[category] || CATEGORY_ICONS['Other']
        const displayAmount = Math.abs(tx.amount)

        return (
          <div key={tx.id} className="tx-row">
            {/* Icon */}
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mr-3 flex-shrink-0 text-sm"
              style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
              {icon}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                  {tx.merchantName || tx.name}
                </span>
                {tx.pending && (
                  <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                    style={{ background: 'rgba(245,158,11,0.12)', color: 'var(--amber)', border: '1px solid rgba(245,158,11,0.2)' }}>
                    <Clock size={10} />
                    Pending
                  </span>
                )}
              </div>
              {!compact && (
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {tx.account.name} •••{tx.account.mask}
                </p>
              )}
            </div>

            {/* Category badge */}
            {!compact && (
              <div className="hidden sm:block mr-4">
                <span className="text-xs px-2 py-1 rounded-md"
                  style={{ background: `${color}15`, color, border: `1px solid ${color}25` }}>
                  {category}
                </span>
              </div>
            )}

            {/* Date + Amount */}
            <div className="text-right ml-3">
              <p className="text-sm font-semibold tabular-nums"
                style={{ color: isIncome ? 'var(--green)' : 'var(--text-primary)' }}>
                {isIncome ? '+' : '-'}{formatCurrency(displayAmount)}
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {formatDateShort(tx.date)}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
