import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const fixes = [
    { titleContains: 'Kia Sportage', newImg: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200&q=80' },
    { titleContains: 'Superb', newImg: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1200&q=80' },
    { titleContains: 'Golf', newImg: 'https://images.unsplash.com/photo-1471444928139-48c5bf5173f8?w=1200&q=80' },
  ]
  for (const fix of fixes) {
    const listing = await prisma.listing.findFirst({ where: { title: { contains: fix.titleContains } } })
    if (listing) {
      await prisma.listingImage.updateMany({
        where: { listingId: listing.id },
        data: { cloudStoragePath: fix.newImg },
      })
      console.log(`Fixed image for: ${listing.title}`)
    }
  }
  await prisma.$disconnect()
}
main()
