export const dynamic = 'force-dynamic'

import { prisma } from '@/lib/db'
import { auth } from '@/auth'
import { NextRequest, NextResponse } from 'next/server'

async function isAdmin() {
  const session = await auth()
  return (session?.user as any)?.role === 'ADMIN'
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const campaigns = await prisma.adCampaign.findMany({
    include: { listing: { select: { id: true, title: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(campaigns)
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const data = await req.json()
  const campaign = await prisma.adCampaign.create({
    data: {
      name: data.name,
      advertiserName: data.advertiserName,
      advertiserEmail: data.advertiserEmail,
      type: data.type,
      imageUrl: data.imageUrl || null,
      linkUrl: data.linkUrl || null,
      listingId: data.listingId || null,
      status: data.status || 'PENDING',
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      package: data.package || null,
      priceEur: data.priceEur ? parseFloat(data.priceEur) : 0,
      notes: data.notes || null,
    },
  })
  return NextResponse.json(campaign)
}

export async function PUT(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const data = await req.json()
  const { id, ...updates } = data
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const updateData: any = {}
  if (updates.name !== undefined) updateData.name = updates.name
  if (updates.advertiserName !== undefined) updateData.advertiserName = updates.advertiserName
  if (updates.advertiserEmail !== undefined) updateData.advertiserEmail = updates.advertiserEmail
  if (updates.type !== undefined) updateData.type = updates.type
  if (updates.imageUrl !== undefined) updateData.imageUrl = updates.imageUrl || null
  if (updates.linkUrl !== undefined) updateData.linkUrl = updates.linkUrl || null
  if (updates.listingId !== undefined) updateData.listingId = updates.listingId || null
  if (updates.status !== undefined) updateData.status = updates.status
  if (updates.startDate !== undefined) updateData.startDate = updates.startDate ? new Date(updates.startDate) : null
  if (updates.endDate !== undefined) updateData.endDate = updates.endDate ? new Date(updates.endDate) : null
  if (updates.package !== undefined) updateData.package = updates.package
  if (updates.priceEur !== undefined) updateData.priceEur = parseFloat(updates.priceEur)
  if (updates.notes !== undefined) updateData.notes = updates.notes || null

  const campaign = await prisma.adCampaign.update({ where: { id }, data: updateData })
  return NextResponse.json(campaign)
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await req.json()
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  await prisma.adCampaign.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
