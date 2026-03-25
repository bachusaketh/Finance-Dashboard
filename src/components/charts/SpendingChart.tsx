'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { SpendingByCategory } from '@/types'
import { formatCurrency } from '@/lib/utils'

interface Props {
  data: SpendingByCategory[]
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  return (
    <div className="px-3 py-2 rounded-lg shadow-xl text-sm"
      style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
      <p className="font-medium">{item.icon} {item.category}</p>
      <p className="tabular-nums mt-1" style={{ color: 'var(--text-secondary)' }}>
        {formatCurrency(item.total)}
        <span className="ml-2 text-xs">({item.percentage.toFixed(1)}%)</span>
      </p>
      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{item.count} transactions</p>
    </div>
  )
}

function CustomLegend({ payload }: any) {
  if (!payload) return null
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 justify-center">
      {payload.map((entry: any, i: number) => (
        <div key={i} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: entry.color }} />
          {entry.value}
        </div>
      ))}
    </div>
  )
}

export default function SpendingChart({ data }: Props) {
  if (!data.length) {
    return (
      <div className="card p-6">
        <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Spending by Category</h3>
        <div className="flex items-center justify-center h-48" style={{ color: 'var(--text-muted)' }}>
          <p className="text-sm">No spending data this month</p>
        </div>
      </div>
    )
  }

  const total = data.reduce((s, d) => s + d.total, 0)

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-1">
        <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Spending by Category</h3>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>This month</span>
      </div>
      <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>
        Total: <span className="font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>{formatCurrency(total)}</span>
      </p>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={65}
            outerRadius={100}
            paddingAngle={3}
            dataKey="total"
            nameKey="category"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} opacity={0.9} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend content={<CustomLegend />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
