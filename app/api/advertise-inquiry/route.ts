export const dynamic = 'force-dynamic'

import { prisma } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()
    if (!data.companyName || !data.contactName || !data.email || !data.message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    const inquiry = await prisma.adInquiry.create({
      data: {
        companyName: data.companyName,
        contactName: data.contactName,
        email: data.email,
        phone: data.phone || null,
        package: data.package || null,
        message: data.message,
      },
    })
    return NextResponse.json(inquiry)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
