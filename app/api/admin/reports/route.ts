export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    const reports = await prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        listing: { select: { id: true, title: true, status: true } },
        reporter: { select: { id: true, name: true, email: true } },
      },
    })
    return NextResponse.json(reports)
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    const { id, status } = (await request.json()) ?? {}
    if (!id || !status) return NextResponse.json({ error: 'id and status required' }, { status: 400 })
    const report = await prisma.report.update({
      where: { id },
      data: { status, resolvedAt: status !== 'PENDING' ? new Date() : null },
    })
    return NextResponse.json(report)
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
