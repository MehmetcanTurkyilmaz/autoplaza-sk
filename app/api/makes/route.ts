export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const categoryId = request.nextUrl.searchParams.get('categoryId')
    if (categoryId) {
      // Return only makes linked to this category
      const links = await prisma.makeCategoryLink.findMany({
        where: { categoryId },
        include: { make: true },
        orderBy: { make: { name: 'asc' } },
      })
      const makes = links.map(l => l.make)
      return NextResponse.json(makes)
    }
    const makes = await prisma.make.findMany({ orderBy: { name: 'asc' } })
    return NextResponse.json(makes)
  } catch (err: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
