'use client'

import { formatCurrency } from '@/lib/utils'
import { TrendingUp } from 'lucide-react'

interface Props {
  totalBalance: number
  totalCredit: number
  monthlyIncome: number
  monthlySpending: number
}

export default function NetWorthCard({ totalBalance, totalCredit, monthlyIncome, monthlySpending }: Props) {
  const netWorth = totalBalance - totalCredit
  const cashFlow = monthlyIncome - monthlySpending

  return (
    <div className="card p-6" style={{ background: 'linear-gradient(135deg, #111520 0%, #141b2e 100%)' }}>
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest mb-2" style={{ color: 'var(--text-muted)' }}>Net Worth</p>
          <p className="text-4xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {formatCurrency(netWorth)}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(79,127,255,0.15)', border: '1px solid rgba(79,127,255,0.3)' }}>
          <TrendingUp size={18} style={{ color: 'var(--accent)' }} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
        <div>
          <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Total Assets</p>
          <p className="font-semibold tabular-nums" style={{ color: 'var(--green)' }}>{formatCurrency(totalBalance)}</p>
        </div>
        <div>
          <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Total Debt</p>
          <p className="font-semibold tabular-nums" style={{ color: 'var(--red)' }}>-{formatCurrency(totalCredit)}</p>
        </div>
      </div>
    </div>
  )
}
