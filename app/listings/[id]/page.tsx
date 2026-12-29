import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { ListingDetailClient } from './_components/listing-detail-client'

export const dynamic = 'force-dynamic'

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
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
    },
  })
  if (!listing) notFound()

  const similar = await prisma.listing.findMany({
    where: { status: 'ACTIVE', categoryId: listing.categoryId, id: { not: listing.id } },
    take: 4,
    orderBy: { createdAt: 'desc' },
    include: {
      images: { where: { isCover: true }, take: 1 },
      make: true,
      model: true,
      city: true,
      category: true,
    },
  })

  return <ListingDetailClient listing={JSON.parse(JSON.stringify(listing))} similar={JSON.parse(JSON.stringify(similar))} />
}
