import { prisma } from '@/lib/prisma'
import { HomeClient } from './_components/home-client'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [categoriesRaw, latestListings, activeCount] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.listing.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: {
        images: { where: { isCover: true }, take: 1 },
        make: true,
        model: true,
        city: true,
        category: true,
      },
    }),
    prisma.listing.count({ where: { status: 'ACTIVE' } }),
  ])

  // Attach listing counts to each category
  const categoryCounts = await prisma.listing.groupBy({
    by: ['categoryId'],
    where: { status: 'ACTIVE' },
    _count: { id: true },
  })
  const countMap = Object.fromEntries(categoryCounts.map(c => [c.categoryId, c._count.id]))
  const categories = categoriesRaw.map(cat => ({ ...cat, listingCount: countMap[cat.id] ?? 0 }))

  return <HomeClient categories={categories} latestListings={latestListings} activeCount={activeCount} />
}
