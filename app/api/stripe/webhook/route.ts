export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { stripe, PLANS, AD_PACKAGES } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  try {
    if (!stripe) return NextResponse.json({ error: 'Stripe not configured' }, { status: 503 })
    const rawBody = await request.text()
    const sig = request.headers.get('stripe-signature')
    if (!sig) return NextResponse.json({ error: 'Missing signature' }, { status: 400 })

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
    if (!webhookSecret || webhookSecret === 'whsec_placeholder') {
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 503 })
    }

    const event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret)

    // Idempotency: skip if this event id was already processed.
    try {
      await prisma.webhookEvent.create({ data: { id: event.id, type: event.type } })
    } catch (e: any) {
      if (e?.code === 'P2002') return NextResponse.json({ received: true, duplicate: true })
      throw e
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any

        // --- Advertising package payment ---
        if (session.metadata?.type === 'ad_package') {
          const campaignId = session.metadata?.campaignId || session.client_reference_id
          if (!campaignId) break
          if (session.payment_status && session.payment_status !== 'paid') break
          const pkgKey = (session.metadata?.package || '') as keyof typeof AD_PACKAGES
          const days = AD_PACKAGES[pkgKey]?.days ?? 30
          const start = new Date()
          const end = new Date()
          end.setDate(end.getDate() + days)
          await prisma.adCampaign.update({
            where: { id: campaignId },
            data: {
              status: 'ACTIVE',
              paymentStatus: 'paid',
              paidAt: new Date(),
              startDate: start,
              endDate: end,
              stripePaymentIntentId: (session.payment_intent as string) || null,
              stripeCustomerId: (session.customer as string) || null,
            },
          })
          break
        }

        // --- Dealer subscription ---
        const userId = session.metadata?.userId || session.client_reference_id
        const plan = session.metadata?.plan as keyof typeof PLANS
        if (!userId || !plan) break

        const sub = await stripe.subscriptions.retrieve(session.subscription as string)
        await prisma.subscription.upsert({
          where: { userId },
          create: {
            userId,
            plan,
            status: 'ACTIVE',
            stripeSubscriptionId: sub.id,
            stripePriceId: sub.items.data[0]?.price?.id,
            currentPeriodEnd: new Date((sub as any).current_period_end * 1000),
            maxListings: PLANS[plan]?.maxListings ?? 20,
          },
          update: {
            plan,
            status: 'ACTIVE',
            stripeSubscriptionId: sub.id,
            stripePriceId: sub.items.data[0]?.price?.id,
            currentPeriodEnd: new Date((sub as any).current_period_end * 1000),
            maxListings: PLANS[plan]?.maxListings ?? 20,
          },
        })
        // Upgrade user role to DEALER
        await prisma.user.update({ where: { id: userId }, data: { role: 'DEALER' } })
        break
      }
      case 'customer.subscription.updated': {
        const sub = event.data.object as any
        const existing = await prisma.subscription.findFirst({ where: { stripeSubscriptionId: sub.id } })
        if (existing) {
          const statusMap: Record<string, string> = { active: 'ACTIVE', past_due: 'PAST_DUE', canceled: 'CANCELED', incomplete: 'INCOMPLETE' }
          await prisma.subscription.update({
            where: { id: existing.id },
            data: {
              status: (statusMap[sub.status] || 'ACTIVE') as any,
              currentPeriodEnd: new Date(sub.current_period_end * 1000),
            },
          })
        }
        break
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object as any
        const existing = await prisma.subscription.findFirst({ where: { stripeSubscriptionId: sub.id } })
        if (existing) {
          await prisma.subscription.update({ where: { id: existing.id }, data: { status: 'CANCELED' } })
          await prisma.user.update({ where: { id: existing.userId }, data: { role: 'USER' } })
        }
        break
      }
      case 'checkout.session.expired':
      case 'checkout.session.async_payment_failed': {
        const session = event.data.object as any
        if (session.metadata?.type === 'ad_package') {
          const campaignId = session.metadata?.campaignId || session.client_reference_id
          if (campaignId) {
            await prisma.adCampaign.updateMany({
              where: { id: campaignId, paymentStatus: { not: 'paid' } },
              data: { paymentStatus: 'failed', status: 'REJECTED' },
            })
          }
        }
        break
      }
      case 'invoice.payment_failed': {
        const invoice = event.data.object as any
        if (invoice.subscription) {
          const existing = await prisma.subscription.findFirst({ where: { stripeSubscriptionId: invoice.subscription } })
          if (existing) {
            await prisma.subscription.update({ where: { id: existing.id }, data: { status: 'PAST_DUE' } })
          }
        }
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (err: any) {
    console.error('Webhook error:', err)
    return NextResponse.json({ error: 'Webhook error' }, { status: 400 })
  }
}
