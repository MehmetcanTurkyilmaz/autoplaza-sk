export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { stripe, PLANS } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  try {
    if (!stripe) return NextResponse.json({ error: 'Stripe not configured' }, { status: 503 })
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { plan, type } = await request.json()
    const origin = request.headers.get('origin') || ''

    if (type === 'promotion') {
      // One-time promotion payment
      const { listingId, promotionType } = await request.json().catch(() => ({ listingId: null, promotionType: null }))
      // Handled by /api/promote route instead
      return NextResponse.json({ error: 'Use /api/promote' }, { status: 400 })
    }

    // Subscription checkout
    const planKey = plan as keyof typeof PLANS
    if (!PLANS[planKey]) return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
    const planInfo = PLANS[planKey]

    const user = await prisma.user.findUnique({ where: { id: session.user.id }, include: { subscription: true } })
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    // If already has active subscription, redirect to portal
    if (user.subscription?.stripeSubscriptionId && user.subscription.status === 'ACTIVE') {
      const portalSession = await stripe.billingPortal.sessions.create({
        customer: user.stripeCustomerId!,
        return_url: `${origin}/dealer/dashboard`,
      })
      return NextResponse.json({ url: portalSession.url })
    }

    // Create or reuse Stripe customer
    let customerId = user.stripeCustomerId
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.companyName || user.name || undefined,
        metadata: { userId: user.id },
      })
      customerId = customer.id
      await prisma.user.update({ where: { id: user.id }, data: { stripeCustomerId: customerId } })
    }

    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription' as const,
      line_items: [{
        price_data: {
          currency: 'eur',
          product_data: { name: `AutoPlaza ${planInfo.name}`, description: `Dealer plan: ${planInfo.maxListings} listings` },
          unit_amount: planInfo.price * 100,
          recurring: { interval: 'month' },
        },
        quantity: 1,
      }],
      metadata: { userId: user.id, plan: planKey },
      client_reference_id: user.id,
      success_url: `${origin}/dealer/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing`,
    })

    return NextResponse.json({ url: checkoutSession.url })
  } catch (err: any) {
    console.error('Stripe checkout error:', err)
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 })
  }
}
