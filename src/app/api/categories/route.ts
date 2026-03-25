// src/app/api/categories/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { startOfMonth, endOfMonth, subMonths } from 'date-fns'
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/plaid'

export async function GET() {
  try {
    const startDate = startOfMonth(subMonths(new Date(), 2))
    const endDate = endOfMonth(new Date())

    const categories = await prisma.transaction.groupBy({
      by: ['category'],
      where: {
        date: { gte: startDate, lte: endDate },
        amount: { gt: 0 },
        category: { not: null },
      },
      _sum: { amount: true },
      _count: { id: true },
      orderBy: { _sum: { amount: 'desc' } },
    })

    const total = categories.reduce((sum, c) => sum + (c._sum.amount || 0), 0)

    const result = categories.map(c => ({
      category: c.category || 'Other',
      total: c._sum.amount || 0,
      count: c._count.id,
      percentage: total > 0 ? ((c._sum.amount || 0) / total) * 100 : 0,
      color: CATEGORY_COLORS[c.category || 'Other'] || CATEGORY_COLORS['Other'],
      icon: CATEGORY_ICONS[c.category || 'Other'] || CATEGORY_ICONS['Other'],
    }))

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error fetching categories:', error)
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 })
  }
}
