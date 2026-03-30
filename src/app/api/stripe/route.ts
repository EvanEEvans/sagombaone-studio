import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createAdminClient } from '@/lib/supabase/server'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' })

const TIER_CREDITS: Record<string, { tier: string; credits: number }> = {
  [process.env.STRIPE_PRICE_CREATOR!]: { tier: 'creator', credits: 50 },
  [process.env.STRIPE_PRICE_PRODUCER!]: { tier: 'producer', credits: 200 },
  [process.env.STRIPE_PRICE_LABEL!]: { tier: 'label', credits: 1000 },
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }
  const supabase = await createAdminClient()
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const userId = session.metadata?.user_id
    const priceId = session.metadata?.price_id
    const tierData = priceId ? TIER_CREDITS[priceId] : null
    if (userId && tierData) {
      await supabase.from('profiles').update({
        subscription_tier: tierData.tier, credits_remaining: tierData.credits,
        stripe_customer_id: session.customer as string,
      }).eq('id', userId)
    }
  }
  return NextResponse.json({ received: true })
}
