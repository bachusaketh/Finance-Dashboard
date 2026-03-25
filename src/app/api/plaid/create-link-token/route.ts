// src/app/api/plaid/create-link-token/route.ts
import { NextResponse } from 'next/server'
import { plaidClient, PLAID_PRODUCTS, PLAID_COUNTRY_CODES } from '@/lib/plaid'
import { CountryCode, Products } from 'plaid'

export async function POST() {
  try {
    const request = {
      user: { client_user_id: 'demo-user' },
      client_name: 'Finance Dashboard',
      products: PLAID_PRODUCTS,
      country_codes: PLAID_COUNTRY_CODES,
      language: 'en',
      // Sandbox-specific: redirect_uri not required for sandbox
    }

    const response = await plaidClient.linkTokenCreate(request)
    return NextResponse.json({ link_token: response.data.link_token })
  } catch (error: any) {
    console.error('Error creating link token:', error?.response?.data || error)
    return NextResponse.json(
      { error: 'Failed to create link token', details: error?.response?.data },
      { status: 500 }
    )
  }
}
