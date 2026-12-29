import { prisma } from '@/lib/prisma'
import { ListingsClient } from './_components/listings-client'

export const dynamic = 'force-dynamic'

export default async function ListingsPage() {
  const [categories, makes, cities] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.make.findMany({ orderBy: { name: 'asc' } }),
    prisma.city.findMany({ orderBy: { name: 'asc' } }),
  ])
  return <ListingsClient categories={categories} makes={makes} cities={cities} />
}
