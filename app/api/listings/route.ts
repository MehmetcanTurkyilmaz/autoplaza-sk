export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams
    const page = Math.max(1, parseInt(sp.get('page') ?? '1'))
    const limit = Math.min(50, Math.max(1, parseInt(sp.get('limit') ?? '20')))
    const skip = (page - 1) * limit

    const where: any = { status: 'ACTIVE' }
    if (sp.get('category')) where.categoryId = sp.get('category')
    if (sp.get('make')) where.makeId = sp.get('make')
    if (sp.get('model')) where.modelId = sp.get('model')
    if (sp.get('city')) where.cityId = sp.get('city')
    if (sp.get('fuel')) {
      const fuels = sp.get('fuel')!.split(',').filter(Boolean)
      if (fuels.length === 1) where.fuelType = fuels[0]
      else if (fuels.length > 1) where.fuelType = { in: fuels }
    }
    if (sp.get('transmission')) {
      const trans = sp.get('transmission')!.split(',').filter(Boolean)
      if (trans.length === 1) where.transmission = trans[0]
      else if (trans.length > 1) where.transmission = { in: trans }
    }
    if (sp.get('bodyType')) {
      const bodies = sp.get('bodyType')!.split(',').filter(Boolean)
      if (bodies.length === 1) where.bodyType = bodies[0]
      else if (bodies.length > 1) where.bodyType = { in: bodies }
    }
    if (sp.get('color')) {
      const colors = sp.get('color')!.split(',').filter(Boolean)
      if (colors.length === 1) where.color = colors[0]
      else if (colors.length > 1) where.color = { in: colors }
    }
    if (sp.get('yearFrom') || sp.get('yearTo')) {
      where.year = {}
      if (sp.get('yearFrom')) where.year.gte = parseInt(sp.get('yearFrom')!)
      if (sp.get('yearTo')) where.year.lte = parseInt(sp.get('yearTo')!)
    }
    if (sp.get('priceFrom') || sp.get('priceTo')) {
      where.price = {}
      if (sp.get('priceFrom')) where.price.gte = parseFloat(sp.get('priceFrom')!)
      if (sp.get('priceTo')) where.price.lte = parseFloat(sp.get('priceTo')!)
    }
    if (sp.get('mileageFrom') || sp.get('mileageTo')) {
      where.mileage = {}
      if (sp.get('mileageFrom')) where.mileage.gte = parseInt(sp.get('mileageFrom')!)
      if (sp.get('mileageTo')) where.mileage.lte = parseInt(sp.get('mileageTo')!)
    }
    if (sp.get('q')) {
      where.OR = [
        { title: { contains: sp.get('q')!, mode: 'insensitive' } },
        { description: { contains: sp.get('q')!, mode: 'insensitive' } },
      ]
    }

    let orderBy: any[] = []
    const sort = sp.get('sort')
    // Always show promoted listings first
    orderBy.push({ promoted: 'desc' })
    if (sort === 'priceAsc') orderBy.push({ price: 'asc' })
    else if (sort === 'priceDesc') orderBy.push({ price: 'desc' })
    else if (sort === 'mileageAsc') orderBy.push({ mileage: 'asc' })
    else if (sort === 'yearDesc') orderBy.push({ year: 'desc' })
    else orderBy.push({ createdAt: 'desc' })

    const include = {
      images: { where: { isCover: true }, take: 1 },
      make: true,
      model: true,
      city: true,
      category: true,
    }

    // Sponsored listings: active, non-expired SPONSORED_LISTING campaigns tied to a listing.
    // These are shown first (page 1) but MUST still satisfy the current search filters.
    const now2 = new Date()
    const sponsoredCampaigns = await prisma.adCampaign.findMany({
      where: {
        type: 'SPONSORED_LISTING',
        status: 'ACTIVE',
        listingId: { not: null },
        OR: [
          { startDate: null, endDate: null },
          { startDate: { lte: now2 }, endDate: { gte: now2 } },
          { startDate: { lte: now2 }, endDate: null },
          { startDate: null, endDate: { gte: now2 } },
        ],
      },
      select: { listingId: true },
    })
    const sponsoredIds = Array.from(new Set(sponsoredCampaigns.map(c => c.listingId).filter(Boolean))) as string[]

    // Organic stream always excludes sponsored ids so they are never duplicated.
    const organicWhere = sponsoredIds.length ? { ...where, id: { notIn: sponsoredIds } } : where

    const [sponsoredListings, organic, total] = await Promise.all([
      page === 1 && sponsoredIds.length
        ? prisma.listing.findMany({ where: { ...where, id: { in: sponsoredIds } }, orderBy, take: 6, include })
        : Promise.resolve([] as any[]),
      prisma.listing.findMany({ where: organicWhere, orderBy, skip, take: limit, include }),
      prisma.listing.count({ where }),
    ])

    const listings = [
      ...sponsoredListings.map((l: any) => ({ ...l, sponsored: true })),
      ...organic.map((l: any) => ({ ...l, sponsored: false })),
    ]

    return NextResponse.json({ listings, total, page, limit })
  } catch (err: any) {
    console.error('Listings GET error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const body = await request.json()
    const {
      title, description, price, year, mileage, fuelType, transmission,
      engineSize, power, bodyType, color, doors, seats, damaged,
      firstRegCountry, stkValidUntil, categoryId, makeId, modelId, cityId, images,
    } = body ?? {}

    if (!title || !price || !year || !categoryId || !makeId || !modelId || !cityId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const listing = await prisma.listing.create({
      data: {
        title,
        description: description ?? null,
        price: parseFloat(price),
        year: parseInt(year),
        mileage: parseInt(mileage ?? '0'),
        fuelType: fuelType ?? 'PETROL',
        transmission: transmission ?? 'MANUAL',
        engineSize: engineSize ? parseInt(engineSize) : null,
        power: power ? parseInt(power) : null,
        bodyType: bodyType ?? null,
        color: color ?? null,
        doors: doors ? parseInt(doors) : null,
        seats: seats ? parseInt(seats) : null,
        damaged: damaged ?? false,
        firstRegCountry: firstRegCountry ?? null,
        stkValidUntil: stkValidUntil ? new Date(stkValidUntil) : null,
        categoryId,
        makeId,
        modelId,
        cityId,
        userId: session.user.id,
        images: {
          create: (images ?? []).map((img: any, idx: number) => ({
            cloudStoragePath: img.cloudStoragePath,
            isPublic: img.isPublic ?? true,
            isCover: idx === 0,
            sortOrder: idx,
          })),
        },
      },
      include: { images: true },
    })

    return NextResponse.json(listing, { status: 201 })
  } catch (err: any) {
    console.error('Listing POST error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
