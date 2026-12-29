export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { stripe, AD_PACKAGES } from '@/lib/stripe'

// Create a Stripe Checkout session for an advertising package.
// A PENDING campaign is created and only ACTIVATED by the verified webhook event.
export async function POST(request: NextRequest) {
  try {
    if (!stripe) {
      return NextResponse.json({ error: 'Stripe not configured', code: 'STRIPE_UNCONFIGURED' }, { status: 503 })
    }
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized', code: 'AUTH_REQUIRED' }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const pkgKey = String(body?.package || '').toUpperCase() as keyof typeof AD_PACKAGES
    const pkg = AD_PACKAGES[pkgKey]
    if (!pkg) return NextResponse.json({ error: 'Invalid package' }, { status: 400 })

    const linkUrl = typeof body?.linkUrl === 'string' && body.linkUrl.trim() ? body.linkUrl.trim() : null
    if (linkUrl) {
      try { new URL(linkUrl) } catch { return NextResponse.json({ error: 'Invalid destination URL' }, { status: 400 }) }
    }

    const user = await prisma.user.findUnique({ where: { id: session.user.id } })
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const origin = request.headers.get('origin') || process.env.NEXTAUTH_URL || ''

    // Reuse / create Stripe customer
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

    // Create a PENDING campaign (unpaid). Activation happens only in the webhook.
    const campaign = await prisma.adCampaign.create({
      data: {
        name: `${pkg.name} - ${user.companyName || user.name || user.email}`,
        advertiserName: user.companyName || user.name || user.email,
        advertiserEmail: user.email,
        advertiserUserId: user.id,
        type: pkg.type,
        linkUrl,
        status: 'PENDING',
        package: pkgKey,
        priceEur: pkg.price,
        currency: 'eur',
        paymentStatus: 'unpaid',
        stripeCustomerId: customerId,
      },
    })

    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'payment' as const,
      line_items: [{
        price_data: {
          currency: 'eur',
          product_data: { name: `AutoPlaza reklama - ${pkg.name}`, description: `${pkg.days} dní / ${pkg.days} days` },
          unit_amount: Math.round(pkg.price * 100),
        },
        quantity: 1,
      }],
      metadata: { type: 'ad_package', campaignId: campaign.id, userId: user.id, package: pkgKey },
      client_reference_id: campaign.id,
      invoice_creation: { enabled: true },
      success_url: `${origin}/advertiser/dashboard?ad_success=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/advertise?ad_cancelled=1`,
    })

    await prisma.adCampaign.update({ where: { id: campaign.id }, data: { stripeSessionId: checkoutSession.id } })

    return NextResponse.json({ url: checkoutSession.url })
  } catch (err: any) {
    console.error('Ad checkout error:', err)
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 })
  }
}
