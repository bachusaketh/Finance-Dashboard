// src/types/index.ts

export interface TransactionWithAccount {
  id: string
  amount: number
  date: Date
  name: string
  merchantName: string | null
  category: string | null
  categoryDetailed: string | null
  pending: boolean
  paymentChannel: string | null
  account: {
    id: string
    name: string
    type: string
    mask: string | null
  }
}

export interface SpendingByCategory {
  category: string
  total: number
  count: number
  percentage: number
  color: string
  icon: string
}

export interface MonthlySpending {
  month: string
  total: number
  income: number
}

export interface AccountSummary {
  id: string
  name: string
  type: string
  subtype: string | null
  mask: string | null
  currentBalance: number | null
  availableBalance: number | null
  institutionName: string | null
}

export interface BudgetWithSpending {
  id: string
  category: string
  amount: number
  spent: number
  remaining: number
  percentage: number
}

export interface DashboardData {
  accounts: AccountSummary[]
  totalBalance: number
  totalCredit: number
  monthlySpending: number
  monthlyIncome: number
  spendingByCategory: SpendingByCategory[]
  monthlyTrend: MonthlySpending[]
  recentTransactions: TransactionWithAccount[]
  budgets: BudgetWithSpending[]
}
