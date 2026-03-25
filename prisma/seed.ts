// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import { subDays, startOfDay } from 'date-fns'

const prisma = new PrismaClient()

const CATEGORIES = [
  'Food and Drink',
  'Travel',
  'Shopping',
  'Entertainment',
  'Healthcare',
  'Transfer',
  'Payment',
  'Utilities',
  'Transportation',
  'Income',
]

const MERCHANTS: Record<string, { category: string; detailed: string }> = {
  'Whole Foods Market': { category: 'Food and Drink', detailed: 'Groceries' },
  'Starbucks': { category: 'Food and Drink', detailed: 'Coffee Shop' },
  'Netflix': { category: 'Entertainment', detailed: 'Streaming Services' },
  'Uber': { category: 'Transportation', detailed: 'Rideshare' },
  'Amazon': { category: 'Shopping', detailed: 'Online Marketplace' },
  'Delta Airlines': { category: 'Travel', detailed: 'Airlines' },
  'CVS Pharmacy': { category: 'Healthcare', detailed: 'Pharmacy' },
  'PG&E': { category: 'Utilities', detailed: 'Electric Bill' },
  'Spotify': { category: 'Entertainment', detailed: 'Streaming Services' },
  'Chipotle': { category: 'Food and Drink', detailed: 'Restaurant' },
  'Target': { category: 'Shopping', detailed: 'Department Store' },
  'Lyft': { category: 'Transportation', detailed: 'Rideshare' },
  'Trader Joe\'s': { category: 'Food and Drink', detailed: 'Groceries' },
  'Apple': { category: 'Shopping', detailed: 'Electronics' },
  'Gym Membership': { category: 'Healthcare', detailed: 'Fitness Center' },
  'Shell Gas': { category: 'Transportation', detailed: 'Gas Station' },
  'Hulu': { category: 'Entertainment', detailed: 'Streaming Services' },
  'Walgreens': { category: 'Healthcare', detailed: 'Pharmacy' },
  'Airbnb': { category: 'Travel', detailed: 'Lodging' },
  'DoorDash': { category: 'Food and Drink', detailed: 'Food Delivery' },
}

const merchantNames = Object.keys(MERCHANTS)

function randomBetween(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100
}

function randomMerchant() {
  const name = merchantNames[Math.floor(Math.random() * merchantNames.length)]
  return { name, ...MERCHANTS[name] }
}

async function main() {
  console.log('Seeding database...')

  // Create demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      name: 'Alex Johnson',
    },
  })

  // Create a Plaid item (simulated)
  const plaidItem = await prisma.plaidItem.upsert({
    where: { itemId: 'demo-item-001' },
    update: {},
    create: {
      userId: user.id,
      accessToken: 'access-sandbox-demo',
      itemId: 'demo-item-001',
      institutionId: 'ins_3',
      institutionName: 'Chase Bank',
    },
  })

  // Create accounts
  const checking = await prisma.account.upsert({
    where: { plaidAccountId: 'demo-checking-001' },
    update: { currentBalance: 4823.50, availableBalance: 4823.50 },
    create: {
      plaidItemId: plaidItem.id,
      plaidAccountId: 'demo-checking-001',
      name: 'Chase Total Checking',
      type: 'depository',
      subtype: 'checking',
      mask: '4532',
      currentBalance: 4823.50,
      availableBalance: 4823.50,
    },
  })

  const savings = await prisma.account.upsert({
    where: { plaidAccountId: 'demo-savings-001' },
    update: { currentBalance: 12450.00, availableBalance: 12450.00 },
    create: {
      plaidItemId: plaidItem.id,
      plaidAccountId: 'demo-savings-001',
      name: 'Chase Savings',
      type: 'depository',
      subtype: 'savings',
      mask: '8901',
      currentBalance: 12450.00,
      availableBalance: 12450.00,
    },
  })

  const credit = await prisma.account.upsert({
    where: { plaidAccountId: 'demo-credit-001' },
    update: { currentBalance: -1823.45, availableBalance: 8176.55 },
    create: {
      plaidItemId: plaidItem.id,
      plaidAccountId: 'demo-credit-001',
      name: 'Chase Sapphire Preferred',
      type: 'credit',
      subtype: 'credit card',
      mask: '2156',
      currentBalance: -1823.45,
      availableBalance: 8176.55,
    },
  })

  // Generate 90 days of transactions
  const accounts = [checking, credit]
  let txIndex = 0

  for (let day = 90; day >= 0; day--) {
    const date = startOfDay(subDays(new Date(), day))
    const txCount = Math.floor(Math.random() * 5) + 1

    for (let i = 0; i < txCount; i++) {
      const account = accounts[Math.floor(Math.random() * accounts.length)]
      const merchant = randomMerchant()
      const amount = randomBetween(5, 200)
      const txId = `demo-tx-${txIndex++}`

      await prisma.transaction.upsert({
        where: { plaidTransactionId: txId },
        update: {},
        create: {
          accountId: account.id,
          plaidTransactionId: txId,
          amount,
          date,
          name: merchant.name,
          merchantName: merchant.name,
          category: merchant.category,
          categoryDetailed: merchant.detailed,
          pending: day === 0 && Math.random() > 0.7,
          paymentChannel: Math.random() > 0.5 ? 'in store' : 'online',
        },
      })
    }

    // Add income on 1st and 15th of month simulation
    if (day % 15 === 0) {
      await prisma.transaction.upsert({
        where: { plaidTransactionId: `demo-income-${day}` },
        update: {},
        create: {
          accountId: checking.id,
          plaidTransactionId: `demo-income-${day}`,
          amount: -3250.00, // negative = credit/income
          date,
          name: 'Direct Deposit - Employer',
          merchantName: 'Acme Corp',
          category: 'Income',
          categoryDetailed: 'Payroll',
          pending: false,
          paymentChannel: 'other',
        },
      })
    }
  }

  // Create budgets
  const budgets = [
    { category: 'Food and Drink', amount: 600 },
    { category: 'Shopping', amount: 400 },
    { category: 'Entertainment', amount: 150 },
    { category: 'Transportation', amount: 200 },
    { category: 'Healthcare', amount: 100 },
    { category: 'Travel', amount: 500 },
    { category: 'Utilities', amount: 200 },
  ]

  for (const budget of budgets) {
    await prisma.budget.upsert({
      where: { userId_category_period: { userId: user.id, category: budget.category, period: 'monthly' } },
      update: { amount: budget.amount },
      create: { userId: user.id, ...budget, period: 'monthly' },
    })
  }

  console.log('✅ Seed complete!')
  console.log(`   User: ${user.email}`)
  console.log(`   Accounts: 3 (checking, savings, credit)`)
  console.log(`   Transactions: ~${txIndex} generated`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
