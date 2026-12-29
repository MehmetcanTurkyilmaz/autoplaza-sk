export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const setting = await prisma.adNetworkSetting.findFirst()
    let content = ''
    if (setting?.isEnabled && setting?.network === 'ADSENSE' && setting?.publisherId) {
      content = `google.com, ${setting.publisherId}, DIRECT, f08c47fec0942fa0`
    }
    if (setting?.adsTxtContent) {
      content = content ? `${content}\n${setting.adsTxtContent}` : setting.adsTxtContent
    }
    return new NextResponse(content, {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  } catch {
    return new NextResponse('', {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }
}
