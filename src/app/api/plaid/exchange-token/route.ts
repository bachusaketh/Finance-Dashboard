// src/app/api/plaid/exchange-token/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { plaidClient } from '@/lib/plaid'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const { public_token, metadata } = await req.json()

    // Exchange public token for access token
    const exchangeResponse = await plaidClient.itemPublicTokenExchange({
      public_token,
    })

    const { access_token, item_id } = exchangeResponse.data

    // Get institution info
    const institutionId = metadata?.institution?.institution_id
    const institutionName = metadata?.institution?.name

    // Get or create demo user
    const user = await prisma.user.upsert({
      where: { email: 'demo@example.com' },
      update: {},
      create: { email: 'demo@example.com', name: 'Alex Johnson' },
    })

    // Save the Plaid item
    const plaidItem = await prisma.plaidItem.upsert({
      where: { itemId: item_id },
      update: { accessToken: access_token },
      create: {
        userId: user.id,
        accessToken: access_token,
        itemId: item_id,
        institutionId,
        institutionName,
      },
    })

    // Fetch and save accounts
    const accountsResponse = await plaidClient.accountsGet({ access_token })
    for (const account of accountsResponse.data.accounts) {
      await prisma.account.upsert({
        where: { plaidAccountId: account.account_id },
        update: {
          currentBalance: account.balances.current,
          availableBalance: account.balances.available,
        },
        create: {
          plaidItemId: plaidItem.id,
          plaidAccountId: account.account_id,
          name: account.name,
          officialName: account.official_name,
          type: account.type,
          subtype: account.subtype,
          mask: account.mask,
          currentBalance: account.balances.current,
          availableBalance: account.balances.available,
        },
      })
    }

    // Fetch transactions (last 30 days)
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 30)

    const txResponse = await plaidClient.transactionsGet({
      access_token,
      start_date: startDate.toISOString().split('T')[0],
      end_date: new Date().toISOString().split('T')[0],
    })

    for (const tx of txResponse.data.transactions) {
      const account = await prisma.account.findUnique({
        where: { plaidAccountId: tx.account_id },
      })
      if (!account) continue

      const category = tx.personal_finance_category?.primary?.replace(/_/g, ' ') ||
        tx.category?.[0] || 'Other'

      await prisma.transaction.upsert({
        where: { plaidTransactionId: tx.transaction_id },
        update: {},
        create: {
          accountId: account.id,
          plaidTransactionId: tx.transaction_id,
          amount: tx.amount,
          date: new Date(tx.date),
          authorizedDate: tx.authorized_date ? new Date(tx.authorized_date) : null,
          name: tx.name,
          merchantName: tx.merchant_name,
          category,
          categoryDetailed: tx.personal_finance_category?.detailed?.replace(/_/g, ' '),
          pending: tx.pending,
          paymentChannel: tx.payment_channel,
          logoUrl: tx.logo_url,
          website: tx.website,
        },
      })
    }

    return NextResponse.json({ success: true, itemId: item_id })
  } catch (error: any) {
    console.error('Error exchanging token:', error?.response?.data || error)
    return NextResponse.json(
      { error: 'Failed to exchange token', details: error?.response?.data },
      { status: 500 }
    )
  }
}
