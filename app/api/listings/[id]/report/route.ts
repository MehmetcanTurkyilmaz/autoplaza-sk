export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { id } = await params
    const body = await request.json()
    const report = await prisma.report.create({
      data: {
        listingId: id,
        reporterId: session.user.id,
        reason: body?.reason ?? 'No reason provided',
      },
    })
    return NextResponse.json(report, { status: 201 })
  } catch (err: any) {
    console.error('Report error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
