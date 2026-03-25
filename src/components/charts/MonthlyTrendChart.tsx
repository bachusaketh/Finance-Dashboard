'use client'

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine,
} from 'recharts'
import { MonthlySpending } from '@/types'
import { formatCurrency } from '@/lib/utils'

interface Props {
  data: MonthlySpending[]
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="px-3 py-3 rounded-lg shadow-xl text-sm space-y-2"
      style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
      <p className="font-medium text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span style={{ color: 'var(--text-secondary)' }}>{p.name}:</span>
          <span className="font-semibold tabular-nums">{formatCurrency(p.value)}</span>
        </div>
      ))}
      {payload.length === 2 && (
        <div className="pt-1" style={{ borderTop: '1px solid var(--border)' }}>
          <span style={{ color: 'var(--text-muted)' }} className="text-xs">
            Net: {' '}
            <span style={{ color: payload[1].value - payload[0].value >= 0 ? 'var(--green)' : 'var(--red)' }} className="font-semibold">
              {formatCurrency(Math.abs(payload[1].value - payload[0].value))}
              {payload[1].value >= payload[0].value ? ' saved' : ' deficit'}
            </span>
          </span>
        </div>
      )}
    </div>
  )
}

function formatYAxis(value: number): string {
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}k`
  return `$${value}`
}

export default function MonthlyTrendChart({ data }: Props) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Monthly Trend</h3>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Last 6 months</span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barGap={4} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatYAxis}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={45}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="total" name="Spending" fill="#f97316" radius={[4, 4, 0, 0]} opacity={0.85} />
          <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} opacity={0.85} />
        </BarChart>
      </ResponsiveContainer>
      {/* Legend */}
      <div className="flex items-center gap-5 mt-3 justify-center">
        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <div className="w-3 h-3 rounded-sm" style={{ background: '#f97316' }} />
          Spending
        </div>
        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <div className="w-3 h-3 rounded-sm" style={{ background: '#10b981' }} />
          Income
        </div>
      </div>
    </div>
  )
}
