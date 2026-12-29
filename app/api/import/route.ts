export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const user = await prisma.user.findUnique({ where: { id: session.user.id }, include: { subscription: true } })
    if (!user || (user.role !== 'DEALER' && user.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Dealer subscription required' }, { status: 403 })
    }
    if (user.subscription?.plan === 'STARTER') {
      return NextResponse.json({ error: 'CSV import requires Business or Premium plan' }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    if (!file) return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })

    const text = await file.text()
    const lines = text.split('\n').filter(l => l.trim())
    if (lines.length < 2) return NextResponse.json({ error: 'Empty CSV' }, { status: 400 })

    const headers = lines[0].split(';').map(h => h.trim().toLowerCase())
    const requiredHeaders = ['title', 'category', 'make', 'model', 'price', 'year', 'city']
    const missing = requiredHeaders.filter(h => !headers.includes(h))
    if (missing.length) return NextResponse.json({ error: `Missing columns: ${missing.join(', ')}` }, { status: 400 })

    // Load reference data
    const categories = await prisma.category.findMany()
    const makes = await prisma.make.findMany()
    const models = await prisma.model.findMany()
    const cities = await prisma.city.findMany()

    const results = { created: 0, errors: [] as string[] }

    for (let i = 1; i < Math.min(lines.length, 501); i++) {
      const values = lines[i].split(';').map(v => v.trim())
      const row: Record<string, string> = {}
      headers.forEach((h, idx) => { row[h] = values[idx] || '' })

      try {
        const cat = categories.find(c => c.slug === row.category || c.nameSk.toLowerCase() === row.category.toLowerCase() || c.nameEn.toLowerCase() === row.category.toLowerCase())
        const make = makes.find(m => m.name.toLowerCase() === row.make.toLowerCase())
        const model = make ? models.find(m => m.name.toLowerCase() === row.model.toLowerCase() && m.makeId === make.id) : null
        const city = cities.find(c => c.name.toLowerCase() === row.city.toLowerCase())

        if (!cat || !make || !model || !city) {
          results.errors.push(`Row ${i}: Missing reference data (cat:${!!cat} make:${!!make} model:${!!model} city:${!!city})`)
          continue
        }

        await prisma.listing.create({
          data: {
            title: row.title,
            description: row.description || null,
            price: parseFloat(row.price) || 0,
            year: parseInt(row.year) || 2020,
            mileage: parseInt(row.mileage || '0'),
            fuelType: (['PETROL','DIESEL','LPG','CNG','HYBRID','ELECTRIC','OTHER'].includes(row.fuel?.toUpperCase()) ? row.fuel.toUpperCase() : 'PETROL') as any,
            transmission: (['MANUAL','AUTOMATIC','SEMI_AUTOMATIC'].includes(row.transmission?.toUpperCase()) ? row.transmission.toUpperCase() : 'MANUAL') as any,
            engineSize: row.engine_size ? parseInt(row.engine_size) : null,
            power: row.power ? parseInt(row.power) : null,
            bodyType: row.body_type || null,
            color: row.color || null,
            categoryId: cat.id,
            makeId: make.id,
            modelId: model.id,
            cityId: city.id,
            userId: session.user.id,
          },
        })
        results.created++
      } catch (e: any) {
        results.errors.push(`Row ${i}: ${e.message}`)
      }
    }

    return NextResponse.json(results)
  } catch (err: any) {
    console.error('Import error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
