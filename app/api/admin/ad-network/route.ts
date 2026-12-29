export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

async function requireAdmin() {
  const session = await auth()
  if (!session?.user?.id) return null
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (user?.role !== 'ADMIN') return null
  return user
}

export async function GET() {
  try {
    const admin = await requireAdmin()
    if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    let setting = await prisma.adNetworkSetting.findFirst()
    if (!setting) {
      setting = await prisma.adNetworkSetting.create({ data: {} })
    }
    return NextResponse.json(setting)
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const admin = await requireAdmin()
    if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    const body = await request.json()
    const { network, publisherId, scriptSnippet, isEnabled, autoAdsEnabled, headerSlotId, sidebarSlotId, inlineSlotId, adsTxtContent } = body ?? {}
    let existing = await prisma.adNetworkSetting.findFirst()
    if (!existing) {
      existing = await prisma.adNetworkSetting.create({ data: {} })
    }
    const updated = await prisma.adNetworkSetting.update({
      where: { id: existing.id },
      data: {
        network: network ?? existing.network,
        publisherId: publisherId !== undefined ? publisherId : existing.publisherId,
        scriptSnippet: scriptSnippet !== undefined ? scriptSnippet : existing.scriptSnippet,
        isEnabled: isEnabled !== undefined ? isEnabled : existing.isEnabled,
        autoAdsEnabled: autoAdsEnabled !== undefined ? autoAdsEnabled : existing.autoAdsEnabled,
        headerSlotId: headerSlotId !== undefined ? headerSlotId : existing.headerSlotId,
        sidebarSlotId: sidebarSlotId !== undefined ? sidebarSlotId : existing.sidebarSlotId,
        inlineSlotId: inlineSlotId !== undefined ? inlineSlotId : existing.inlineSlotId,
        adsTxtContent: adsTxtContent !== undefined ? adsTxtContent : existing.adsTxtContent,
      },
    })
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
