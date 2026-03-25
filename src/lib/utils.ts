// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(Math.abs(amount))
}

export function formatCurrencySigned(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    signDisplay: 'exceptZero',
  }).format(-amount) // flip: positive DB amount = negative for user
}

export function formatDate(date: Date | string): string {
  return format(new Date(date), 'MMM d, yyyy')
}

export function formatDateShort(date: Date | string): string {
  return format(new Date(date), 'MMM d')
}

export function getCurrentMonthRange() {
  const now = new Date()
  return {
    start: startOfMonth(now),
    end: endOfMonth(now),
  }
}

export function getMonthRange(monthsAgo: number) {
  const date = subMonths(new Date(), monthsAgo)
  return {
    start: startOfMonth(date),
    end: endOfMonth(date),
    label: format(date, 'MMM yyyy'),
  }
}

export function getDemoUserId(): string {
  return process.env.DEMO_USER_ID || 'demo'
}

export function getAccountTypeLabel(type: string, subtype: string | null): string {
  if (subtype) return subtype.charAt(0).toUpperCase() + subtype.slice(1)
  return type.charAt(0).toUpperCase() + type.slice(1)
}

export function getBalanceDisplay(type: string, balance: number | null): number {
  if (balance === null) return 0
  // Credit accounts have negative balance (owed), show as positive debt
  if (type === 'credit') return Math.abs(balance)
  return balance
}
