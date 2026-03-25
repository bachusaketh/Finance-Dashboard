'use client'

import { AccountSummary } from '@/types'
import { formatCurrency } from '@/lib/utils'
import { CreditCard, Landmark, PiggyBank } from 'lucide-react'

interface Props {
  accounts: AccountSummary[]
  totalBalance: number
  totalCredit: number
}

const ACCOUNT_ICONS: Record<string, React.ReactNode> = {
  depository: <Landmark size={14} />,
  credit: <CreditCard size={14} />,
  investment: <PiggyBank size={14} />,
}

const ACCOUNT_COLORS: Record<string, string> = {
  depository: '#4f7fff',
  credit: '#f97316',
  investment: '#10b981',
}

export default function AccountsPanel({ accounts, totalBalance, totalCredit }: Props) {
  return (
    <div className="card p-5">
      <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Accounts</h3>
      <div className="space-y-3">
        {accounts.map(account => {
          const isCredit = account.type === 'credit'
          const balance = isCredit
            ? Math.abs(account.currentBalance || 0)
            : (account.currentBalance || 0)
          const color = ACCOUNT_COLORS[account.type] || '#94a3b8'
          const icon = ACCOUNT_ICONS[account.type] || <Landmark size={14} />

          return (
            <div key={account.id} className="flex items-center gap-3 p-3 rounded-lg transition-colors"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${color}20`, color }}>
                {icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                  {account.name}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {account.institutionName || 'Bank'} •••{account.mask}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold tabular-nums" style={{ color: isCredit ? 'var(--red)' : 'var(--text-primary)' }}>
                  {isCredit ? '-' : ''}{formatCurrency(balance)}
                </p>
                <p className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>
                  {account.subtype || account.type}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 grid grid-cols-2 gap-3" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="p-3 rounded-lg" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
          <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Total Cash</p>
          <p className="font-semibold text-sm tabular-nums" style={{ color: 'var(--green)' }}>{formatCurrency(totalBalance)}</p>
        </div>
        <div className="p-3 rounded-lg" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
          <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Credit Used</p>
          <p className="font-semibold text-sm tabular-nums" style={{ color: 'var(--red)' }}>{formatCurrency(totalCredit)}</p>
        </div>
      </div>
    </div>
  )
}
