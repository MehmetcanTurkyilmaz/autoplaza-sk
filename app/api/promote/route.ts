export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { stripe, PROMOTION_PRICES } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  try {
    if (!stripe) return NextResponse.json({ error: 'Stripe not configured' }, { status: 503 })
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { listingId, promotionType } = await request.json()
    if (!listingId || !promotionType) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    const promoInfo = PROMOTION_PRICES[promotionType as keyof typeof PROMOTION_PRICES]
    if (!promoInfo) return NextResponse.json({ error: 'Invalid promotion type' }, { status: 400 })

    // Verify listing belongs to user
    const listing = await prisma.listing.findFirst({ where: { id: listingId, userId: session.user.id } })
    if (!listing) return NextResponse.json({ error: 'Listing not found' }, { status: 404 })

    const origin = request.headers.get('origin') || ''

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'payment' as const,
      line_items: [{
        price_data: {
          currency: 'eur',
          product_data: { name: `${promoInfo.nameEn} - ${listing.title}` },
          unit_amount: Math.round(promoInfo.price * 100),
        },
        quantity: 1,
      }],
      metadata: { userId: session.user.id, listingId, promotionType, type: 'promotion' },
      success_url: `${origin}/my-listings?promoted=true`,
      cancel_url: `${origin}/my-listings`,
    })

    return NextResponse.json({ url: checkoutSession.url })
  } catch (err: any) {
    console.error('Promote error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

// Apply promotion (called from webhook or admin)
export async function PUT(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { listingId, promotionType } = await request.json()
    const promoInfo = PROMOTION_PRICES[promotionType as keyof typeof PROMOTION_PRICES]
    if (!promoInfo) return NextResponse.json({ error: 'Invalid' }, { status: 400 })

    const until = new Date()
    until.setDate(until.getDate() + promoInfo.days)

    await prisma.listing.update({
      where: { id: listingId },
      data: { promoted: true, promotedUntil: until, promotionType },
    })

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
