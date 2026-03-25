// src/lib/plaid.ts
import { Configuration, PlaidApi, PlaidEnvironments, Products, CountryCode } from 'plaid'

const configuration = new Configuration({
  basePath: PlaidEnvironments[process.env.PLAID_ENV as keyof typeof PlaidEnvironments || 'sandbox'],
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID!,
      'PLAID-SECRET': process.env.PLAID_SECRET!,
    },
  },
})

export const plaidClient = new PlaidApi(configuration)

export const PLAID_PRODUCTS: Products[] = [Products.Transactions]
export const PLAID_COUNTRY_CODES: CountryCode[] = [CountryCode.Us]

export const CATEGORY_COLORS: Record<string, string> = {
  'Food and Drink': '#f97316',
  'Shopping': '#8b5cf6',
  'Entertainment': '#ec4899',
  'Transportation': '#06b6d4',
  'Healthcare': '#10b981',
  'Travel': '#f59e0b',
  'Utilities': '#6366f1',
  'Transfer': '#64748b',
  'Payment': '#84cc16',
  'Income': '#22c55e',
  'Other': '#94a3b8',
}

export const CATEGORY_ICONS: Record<string, string> = {
  'Food and Drink': '🍽️',
  'Shopping': '🛍️',
  'Entertainment': '🎬',
  'Transportation': '🚗',
  'Healthcare': '⚕️',
  'Travel': '✈️',
  'Utilities': '💡',
  'Transfer': '💸',
  'Payment': '💳',
  'Income': '💰',
  'Other': '📦',
}
