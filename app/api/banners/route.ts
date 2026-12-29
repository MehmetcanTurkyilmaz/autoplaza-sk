export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const position = request.nextUrl.searchParams.get('position')
    const where: any = { isActive: true }
    if (position) where.position = position

    const banners = await prisma.bannerAd.findMany({
      where,
      orderBy: { sortOrder: 'asc' },
    })

    // Increment impressions
    if (banners.length > 0) {
      const ids = banners.map(b => b.id)
      await prisma.bannerAd.updateMany({ where: { id: { in: ids } }, data: { impressions: { increment: 1 } } })
    }

    return NextResponse.json(banners)
  } catch {
    return NextResponse.json([], { status: 200 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { bannerId } = await request.json()
    if (bannerId) {
      await prisma.bannerAd.update({ where: { id: bannerId }, data: { clicks: { increment: 1 } } })
    }
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false })
  }
}
