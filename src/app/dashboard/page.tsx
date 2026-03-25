// src/app/dashboard/page.tsx
import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns'
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/plaid'
import DashboardClient from '@/components/dashboard/DashboardClient'

async function getDashboardData() {
  const now = new Date()
  const monthStart = startOfMonth(now)
  const monthEnd = endOfMonth(now)

  const [
    accounts,
    monthlySpendingRaw,
    monthlyIncomeRaw,
    categorySpend,
    recentTransactions,
    budgets,
  ] = await Promise.all([
    prisma.account.findMany({
      include: { plaidItem: { select: { institutionName: true } } },
      orderBy: { type: 'asc' },
    }),
    prisma.transaction.aggregate({
      where: { date: { gte: monthStart, lte: monthEnd }, amount: { gt: 0 } },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { date: { gte: monthStart, lte: monthEnd }, amount: { lt: 0 } },
      _sum: { amount: true },
    }),
    prisma.transaction.groupBy({
      by: ['category'],
      where: {
        date: { gte: monthStart, lte: monthEnd },
        amount: { gt: 0 },
        category: { not: null },
      },
      _sum: { amount: true },
      _count: { id: true },
      orderBy: { _sum: { amount: 'desc' } },
    }),
    prisma.transaction.findMany({
      take: 10,
      orderBy: { date: 'desc' },
      include: { account: { select: { id: true, name: true, type: true, mask: true } } },
    }),
    prisma.budget.findMany({ where: { period: 'monthly' } }),
  ])

  const totalSpend = monthlySpendingRaw._sum.amount || 0
  const spendingByCategory = categorySpend.map(c => ({
    category: c.category || 'Other',
    total: Math.round((c._sum.amount || 0) * 100) / 100,
    count: c._count.id,
    percentage: totalSpend > 0 ? ((c._sum.amount || 0) / totalSpend) * 100 : 0,
    color: CATEGORY_COLORS[c.category || 'Other'] || CATEGORY_COLORS['Other'],
    icon: CATEGORY_ICONS[c.category || 'Other'] || CATEGORY_ICONS['Other'],
  }))

  const monthlyTrend = await Promise.all(
    Array.from({ length: 6 }, (_, i) => {
      const date = subMonths(now, 5 - i)
      return Promise.all([
        prisma.transaction.aggregate({
          where: { date: { gte: startOfMonth(date), lte: endOfMonth(date) }, amount: { gt: 0 } },
          _sum: { amount: true },
        }),
        prisma.transaction.aggregate({
          where: { date: { gte: startOfMonth(date), lte: endOfMonth(date) }, amount: { lt: 0 } },
          _sum: { amount: true },
        }),
      ]).then(([spend, income]) => ({
        month: format(date, 'MMM'),
        total: Math.round((spend._sum.amount || 0) * 100) / 100,
        income: Math.round(Math.abs(income._sum.amount || 0) * 100) / 100,
      }))
    })
  )

  const budgetsWithSpending = await Promise.all(
    budgets.map(async b => {
      const spent = await prisma.transaction.aggregate({
        where: { category: b.category, date: { gte: monthStart, lte: monthEnd }, amount: { gt: 0 } },
        _sum: { amount: true },
      })
      const spentAmount = Math.round((spent._sum.amount || 0) * 100) / 100
      return {
        id: b.id,
        category: b.category,
        amount: b.amount,
        spent: spentAmount,
        remaining: b.amount - spentAmount,
        percentage: (spentAmount / b.amount) * 100,
      }
    })
  )

  return {
    accounts: accounts.map(a => ({
      id: a.id,
      name: a.name,
      type: a.type,
      subtype: a.subtype,
      mask: a.mask,
      currentBalance: a.currentBalance,
      availableBalance: a.availableBalance,
      institutionName: a.plaidItem.institutionName,
    })),
    totalBalance: Math.round(accounts.filter(a => a.type !== 'credit').reduce((s, a) => s + (a.currentBalance || 0), 0) * 100) / 100,
    totalCredit: Math.round(accounts.filter(a => a.type === 'credit').reduce((s, a) => s + Math.abs(a.currentBalance || 0), 0) * 100) / 100,
    monthlySpending: Math.round(totalSpend * 100) / 100,
    monthlyIncome: Math.round(Math.abs(monthlyIncomeRaw._sum.amount || 0) * 100) / 100,
    spendingByCategory,
    monthlyTrend,
    recentTransactions: recentTransactions.map(t => ({
      ...t,
      date: t.date.toISOString(),
      authorizedDate: t.authorizedDate?.toISOString() || null,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    })),
    budgets: budgetsWithSpending,
  }
}

export default async function DashboardPage() {
  const data = await getDashboardData()
  return <DashboardClient data={data} />
}
