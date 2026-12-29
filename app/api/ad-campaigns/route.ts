export const dynamic = 'force-dynamic'

import { prisma } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

// Public: get active campaigns for display
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') // BANNER_HEADER, BANNER_INLINE, SPONSORED_LISTING
    const now = new Date()

    const where: any = {
      status: 'ACTIVE',
      OR: [
        { startDate: null, endDate: null },
        { startDate: { lte: now }, endDate: { gte: now } },
        { startDate: { lte: now }, endDate: null },
        { startDate: null, endDate: { gte: now } },
      ],
    }
    if (type) where.type = type

    const campaigns = await prisma.adCampaign.findMany({
      where,
      include: { listing: { include: { images: true, make: true, model: true, city: true, category: true } } },
      orderBy: { createdAt: 'desc' },
      take: 10,
    })

    // Increment impressions
    if (campaigns.length > 0) {
      await prisma.adCampaign.updateMany({
        where: { id: { in: campaigns.map(c => c.id) } },
        data: { impressions: { increment: 1 } },
      })
    }

    return NextResponse.json(campaigns)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

// Track click
export async function POST(req: NextRequest) {
  try {
    const { id } = await req.json()
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    await prisma.adCampaign.update({ where: { id }, data: { clicks: { increment: 1 } } })
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
