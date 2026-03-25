// src/app/api/dashboard/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns'
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/plaid'

export async function GET() {
  try {
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)

    // Fetch all accounts with institution info
    const accounts = await prisma.account.findMany({
      include: { plaidItem: { select: { institutionName: true } } },
      orderBy: { type: 'asc' },
    })

    // Monthly spending (expenses only, amount > 0)
    const monthlySpendingRaw = await prisma.transaction.aggregate({
      where: {
        date: { gte: monthStart, lte: monthEnd },
        amount: { gt: 0 },
      },
      _sum: { amount: true },
    })

    // Monthly income (amount < 0 = credit/deposit)
    const monthlyIncomeRaw = await prisma.transaction.aggregate({
      where: {
        date: { gte: monthStart, lte: monthEnd },
        amount: { lt: 0 },
      },
      _sum: { amount: true },
    })

    // Spending by category (current month)
    const categorySpend = await prisma.transaction.groupBy({
      by: ['category'],
      where: {
        date: { gte: monthStart, lte: monthEnd },
        amount: { gt: 0 },
        category: { not: null },
      },
      _sum: { amount: true },
      _count: { id: true },
      orderBy: { _sum: { amount: 'desc' } },
    })

    const totalSpend = monthlySpendingRaw._sum.amount || 0

    const spendingByCategory = categorySpend.map(c => ({
      category: c.category || 'Other',
      total: Math.round((c._sum.amount || 0) * 100) / 100,
      count: c._count.id,
      percentage: totalSpend > 0 ? ((c._sum.amount || 0) / totalSpend) * 100 : 0,
      color: CATEGORY_COLORS[c.category || 'Other'] || CATEGORY_COLORS['Other'],
      icon: CATEGORY_ICONS[c.category || 'Other'] || CATEGORY_ICONS['Other'],
    }))

    // Monthly trend (last 6 months)
    const monthlyTrend = await Promise.all(
      Array.from({ length: 6 }, (_, i) => {
        const date = subMonths(now, 5 - i)
        const start = startOfMonth(date)
        const end = endOfMonth(date)
        return Promise.all([
          prisma.transaction.aggregate({
            where: { date: { gte: start, lte: end }, amount: { gt: 0 } },
            _sum: { amount: true },
          }),
          prisma.transaction.aggregate({
            where: { date: { gte: start, lte: end }, amount: { lt: 0 } },
            _sum: { amount: true },
          }),
        ]).then(([spend, income]) => ({
          month: format(date, 'MMM'),
          total: Math.round((spend._sum.amount || 0) * 100) / 100,
          income: Math.round(Math.abs(income._sum.amount || 0) * 100) / 100,
        }))
      })
    )

    // Recent transactions (last 10)
    const recentTransactions = await prisma.transaction.findMany({
      take: 10,
      orderBy: { date: 'desc' },
      include: {
        account: { select: { id: true, name: true, type: true, mask: true } },
      },
    })

    // Budgets with current spending
    const budgets = await prisma.budget.findMany({
      where: { period: 'monthly' },
    })

    const budgetsWithSpending = await Promise.all(
      budgets.map(async budget => {
        const spent = await prisma.transaction.aggregate({
          where: {
            category: budget.category,
            date: { gte: monthStart, lte: monthEnd },
            amount: { gt: 0 },
          },
          _sum: { amount: true },
        })
        const spentAmount = Math.round((spent._sum.amount || 0) * 100) / 100
        return {
          id: budget.id,
          category: budget.category,
          amount: budget.amount,
          spent: spentAmount,
          remaining: budget.amount - spentAmount,
          percentage: (spentAmount / budget.amount) * 100,
        }
      })
    )

    // Totals
    const totalBalance = accounts
      .filter(a => a.type !== 'credit')
      .reduce((sum, a) => sum + (a.currentBalance || 0), 0)

    const totalCredit = accounts
      .filter(a => a.type === 'credit')
      .reduce((sum, a) => sum + Math.abs(a.currentBalance || 0), 0)

    return NextResponse.json({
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
      totalBalance: Math.round(totalBalance * 100) / 100,
      totalCredit: Math.round(totalCredit * 100) / 100,
      monthlySpending: Math.round(totalSpend * 100) / 100,
      monthlyIncome: Math.round(Math.abs(monthlyIncomeRaw._sum.amount || 0) * 100) / 100,
      spendingByCategory,
      monthlyTrend,
      recentTransactions,
      budgets: budgetsWithSpending,
    })
  } catch (error) {
    console.error('Dashboard error:', error)
    return NextResponse.json({ error: 'Failed to load dashboard' }, { status: 500 })
  }
}
