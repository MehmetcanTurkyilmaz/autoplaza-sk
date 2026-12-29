export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        make: true,
        model: true,
        city: true,
        category: true,
        user: { select: { id: true, name: true, phone: true, createdAt: true } },
        _count: { select: { favorites: true, conversations: true } },
      },
    })
    if (!listing) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    return NextResponse.json(listing)
  } catch (err: any) {
    console.error('Listing GET error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { id } = await params
    const existing = await prisma.listing.findUnique({ where: { id } })
    if (!existing || (existing.userId !== session.user.id && (session.user as any).role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    const body = await request.json()
    const updated = await prisma.listing.update({
      where: { id },
      data: {
        ...(body.title && { title: body.title }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.price && { price: parseFloat(body.price) }),
        ...(body.year && { year: parseInt(body.year) }),
        ...(body.mileage !== undefined && { mileage: parseInt(body.mileage) }),
        ...(body.fuelType && { fuelType: body.fuelType }),
        ...(body.transmission && { transmission: body.transmission }),
        ...(body.engineSize !== undefined && { engineSize: body.engineSize ? parseInt(body.engineSize) : null }),
        ...(body.power !== undefined && { power: body.power ? parseInt(body.power) : null }),
        ...(body.bodyType !== undefined && { bodyType: body.bodyType }),
        ...(body.color !== undefined && { color: body.color }),
        ...(body.doors !== undefined && { doors: body.doors ? parseInt(body.doors) : null }),
        ...(body.seats !== undefined && { seats: body.seats ? parseInt(body.seats) : null }),
        ...(body.damaged !== undefined && { damaged: body.damaged }),
        ...(body.firstRegCountry !== undefined && { firstRegCountry: body.firstRegCountry }),
        ...(body.stkValidUntil !== undefined && { stkValidUntil: body.stkValidUntil ? new Date(body.stkValidUntil) : null }),
        ...(body.categoryId && { categoryId: body.categoryId }),
        ...(body.makeId && { makeId: body.makeId }),
        ...(body.modelId && { modelId: body.modelId }),
        ...(body.cityId && { cityId: body.cityId }),
        ...(body.status && { status: body.status }),
      },
    })
    return NextResponse.json(updated)
  } catch (err: any) {
    console.error('Listing PUT error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { id } = await params
    const existing = await prisma.listing.findUnique({ where: { id } })
    if (!existing || (existing.userId !== session.user.id && (session.user as any).role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    await prisma.listing.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('Listing DELETE error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
