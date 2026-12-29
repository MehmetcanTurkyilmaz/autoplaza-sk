export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const setting = await prisma.adNetworkSetting.findFirst()
    if (!setting || !setting.isEnabled) {
      return NextResponse.json({ isEnabled: false })
    }
    return NextResponse.json({
      isEnabled: setting.isEnabled,
      network: setting.network,
      publisherId: setting.publisherId ?? '',
      autoAdsEnabled: setting.autoAdsEnabled,
      headerSlotId: setting.headerSlotId ?? '',
      sidebarSlotId: setting.sidebarSlotId ?? '',
      inlineSlotId: setting.inlineSlotId ?? '',
      scriptSnippet: setting.scriptSnippet ?? '',
    })
  } catch {
    return NextResponse.json({ isEnabled: false })
  }
}
