// src/app/api/plaid/sync/route.ts
import { NextResponse } from 'next/server'
import { plaidClient } from '@/lib/plaid'
import { prisma } from '@/lib/prisma'

export async function POST() {
  try {
    const plaidItems = await prisma.plaidItem.findMany({
      include: { accounts: true },
    })

    let totalSynced = 0

    for (const item of plaidItems) {
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 30)

      try {
        const txResponse = await plaidClient.transactionsGet({
          access_token: item.accessToken,
          start_date: startDate.toISOString().split('T')[0],
          end_date: new Date().toISOString().split('T')[0],
        })

        for (const tx of txResponse.data.transactions) {
          const account = item.accounts.find(a => a.plaidAccountId === tx.account_id)
          if (!account) continue

          const category = tx.personal_finance_category?.primary?.replace(/_/g, ' ') ||
            tx.category?.[0] || 'Other'

          await prisma.transaction.upsert({
            where: { plaidTransactionId: tx.transaction_id },
            update: { pending: tx.pending },
            create: {
              accountId: account.id,
              plaidTransactionId: tx.transaction_id,
              amount: tx.amount,
              date: new Date(tx.date),
              name: tx.name,
              merchantName: tx.merchant_name,
              category,
              categoryDetailed: tx.personal_finance_category?.detailed?.replace(/_/g, ' '),
              pending: tx.pending,
              paymentChannel: tx.payment_channel,
            },
          })
          totalSynced++
        }

        // Update account balances
        const accountsResp = await plaidClient.accountsGet({ access_token: item.accessToken })
        for (const acc of accountsResp.data.accounts) {
          await prisma.account.updateMany({
            where: { plaidAccountId: acc.account_id },
            data: {
              currentBalance: acc.balances.current,
              availableBalance: acc.balances.available,
            },
          })
        }
      } catch (err) {
        console.error(`Failed to sync item ${item.itemId}:`, err)
      }
    }

    return NextResponse.json({ success: true, synced: totalSynced })
  } catch (error) {
    console.error('Sync error:', error)
    return NextResponse.json({ error: 'Sync failed' }, { status: 500 })
  }
}
