export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const makeId = request.nextUrl.searchParams.get('makeId')
    const where = makeId ? { makeId } : {}
    const models = await prisma.model.findMany({ where, orderBy: { name: 'asc' }, include: { make: true } })
    return NextResponse.json(models)
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
