export const dynamic = 'force-dynamic'

import { prisma } from '@/lib/db'
import { auth } from '@/auth'
import { NextRequest, NextResponse } from 'next/server'

// Returns ONLY the campaigns owned by the currently logged-in advertiser.
export async function GET() {
  const session = await auth()
  const userId = (session?.user as any)?.id
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Auto-expire: mark the advertiser's own ACTIVE campaigns whose window has passed.
  const now = new Date()
  await prisma.adCampaign.updateMany({
    where: { advertiserUserId: userId, status: 'ACTIVE', endDate: { lt: now } },
    data: { status: 'EXPIRED' },
  })

  const campaigns = await prisma.adCampaign.findMany({
    where: { advertiserUserId: userId },
    include: { listing: { select: { id: true, title: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(campaigns)
}

// Lets an advertiser edit ONLY their own campaign creative (image/link) or request a renewal.
export async function PUT(req: NextRequest) {
  const session = await auth()
  const userId = (session?.user as any)?.id
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const data = await req.json().catch(() => ({}))
  const id = data?.id
  if (!id || typeof id !== 'string') return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  // Ownership check: the campaign must belong to this user.
  const existing = await prisma.adCampaign.findUnique({ where: { id } })
  if (!existing || existing.advertiserUserId !== userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const update: any = {}

  if (typeof data.imageUrl === 'string') {
    const v = data.imageUrl.trim()
    if (v && !/^https?:\/\/.+/i.test(v)) return NextResponse.json({ error: 'Invalid image URL' }, { status: 400 })
    update.imageUrl = v || null
  }
  if (typeof data.linkUrl === 'string') {
    const v = data.linkUrl.trim()
    if (v && !/^https?:\/\/.+/i.test(v)) return NextResponse.json({ error: 'Invalid link URL' }, { status: 400 })
    update.linkUrl = v || null
  }
  if (data.requestRenewal === true) {
    update.renewalRequested = true
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: 'Nothing to update' }, { status: 400 })
  }

  const updated = await prisma.adCampaign.update({ where: { id }, data: update })
  return NextResponse.json(updated)
}
