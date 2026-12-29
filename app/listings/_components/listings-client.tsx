'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { ListingCard } from '@/components/listing-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FadeIn, Stagger, StaggerItem } from '@/components/ui/animate'
import { useI18n } from '@/lib/i18n'
import type { TranslationKey } from '@/lib/i18n'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { AdNetworkUnit } from '@/components/ad-network-unit'
import { DirectAdBanner } from '@/components/direct-ad-banner'
import { MultiSelectFilter } from '@/components/multi-select-filter'

const FUEL_TYPES = ['PETROL', 'DIESEL', 'LPG', 'CNG', 'HYBRID', 'ELECTRIC', 'OTHER']
const TRANS_TYPES = ['MANUAL', 'AUTOMATIC', 'SEMI_AUTOMATIC']
const BODY_TYPES = ['Sedan', 'Kombi', 'Hatchback', 'SUV', 'Kupé', 'Kabriolet', 'MPV', 'Pick-up', 'Van', 'Ostatné']
const BODY_TYPE_KEYS: Record<string, string> = { 'Sedan': 'bodySedan', 'Kombi': 'bodyKombi', 'Hatchback': 'bodyHatchback', 'SUV': 'bodySUV', 'Kupé': 'bodyKupe', 'Kabriolet': 'bodyKabriolet', 'MPV': 'bodyMPV', 'Pick-up': 'bodyPickup', 'Van': 'bodyVan', 'Ostatné': 'bodyOther' }
const COLORS = ['White', 'Black', 'Silver', 'Gray', 'Blue', 'Red', 'Green', 'Brown', 'Yellow', 'Orange', 'Gold', 'Beige', 'Other']
const COLOR_KEYS: Record<string, string> = { 'White': 'colorWhite', 'Black': 'colorBlack', 'Silver': 'colorSilver', 'Gray': 'colorGray', 'Blue': 'colorBlue', 'Red': 'colorRed', 'Green': 'colorGreen', 'Brown': 'colorBrown', 'Yellow': 'colorYellow', 'Orange': 'colorOrange', 'Gold': 'colorGold', 'Beige': 'colorBeige', 'Other': 'colorOther' }

export function ListingsClient({ categories, makes: initialMakes, cities }: { categories: any[]; makes: any[]; cities: any[] }) {
  const { t, lang } = useI18n()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [listings, setListings] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [makes, setMakes] = useState<any[]>(initialMakes ?? [])
  const [models, setModels] = useState<any[]>([])
  const [showFilters, setShowFilters] = useState(false)

  const parseMulti = (key: string) => searchParams?.get(key)?.split(',').filter(Boolean) ?? []

  const [filters, setFilters] = useState({
    q: searchParams?.get('q') ?? '',
    category: searchParams?.get('category') ?? '',
    make: searchParams?.get('make') ?? '',
    model: searchParams?.get('model') ?? '',
    city: searchParams?.get('city') ?? '',
    fuel: parseMulti('fuel'),
    transmission: parseMulti('transmission'),
    bodyType: parseMulti('bodyType'),
    color: parseMulti('color'),
    yearFrom: searchParams?.get('yearFrom') ?? '',
    yearTo: searchParams?.get('yearTo') ?? '',
    priceFrom: searchParams?.get('priceFrom') ?? '',
    priceTo: searchParams?.get('priceTo') ?? '',
    mileageFrom: searchParams?.get('mileageFrom') ?? '',
    mileageTo: searchParams?.get('mileageTo') ?? '',
    sort: searchParams?.get('sort') ?? 'newest',
  })

  // When category changes, fetch makes for that category
  useEffect(() => {
    if (filters.category) {
      fetch(`/api/makes?categoryId=${filters.category}`).then(r => r.json()).then(d => setMakes(d ?? [])).catch(() => setMakes([]))
    } else {
      setMakes(initialMakes ?? [])
    }
  }, [filters.category, initialMakes])

  // Fetch models when make changes
  useEffect(() => {
    if (filters.make) {
      fetch(`/api/models?makeId=${filters.make}`).then(r => r.json()).then(setModels).catch(() => setModels([]))
    } else {
      setModels([])
    }
  }, [filters.make])

  const fetchListings = useCallback(async (p: number) => {
    setLoading(true)
    const params = new URLSearchParams()
    params.set('page', String(p))
    params.set('limit', '20')
    if (filters.q) params.set('q', filters.q)
    if (filters.category) params.set('category', filters.category)
    if (filters.make) params.set('make', filters.make)
    if (filters.model) params.set('model', filters.model)
    if (filters.city) params.set('city', filters.city)
    if (filters.fuel.length) params.set('fuel', filters.fuel.join(','))
    if (filters.transmission.length) params.set('transmission', filters.transmission.join(','))
    if (filters.bodyType.length) params.set('bodyType', filters.bodyType.join(','))
    if (filters.color.length) params.set('color', filters.color.join(','))
    if (filters.yearFrom) params.set('yearFrom', filters.yearFrom)
    if (filters.yearTo) params.set('yearTo', filters.yearTo)
    if (filters.priceFrom) params.set('priceFrom', filters.priceFrom)
    if (filters.priceTo) params.set('priceTo', filters.priceTo)
    if (filters.mileageFrom) params.set('mileageFrom', filters.mileageFrom)
    if (filters.mileageTo) params.set('mileageTo', filters.mileageTo)
    if (filters.sort && filters.sort !== 'newest') params.set('sort', filters.sort)

    // Update URL
    router.replace(`/listings?${params.toString()}`, { scroll: false })

    try {
      const res = await fetch(`/api/listings?${params.toString()}`)
      const data = await res.json()
      setListings(data?.listings ?? [])
      setTotal(data?.total ?? 0)
    } catch {
      setListings([])
      setTotal(0)
    }
    setLoading(false)
  }, [filters, router])

  useEffect(() => {
    fetchListings(page)
  }, [page, fetchListings])

  const handleFilterChange = (key: string, value: string) => {
    if (key === 'category') {
      setFilters(prev => ({ ...prev, category: value, make: '', model: '' }))
    } else if (key === 'make') {
      setFilters(prev => ({ ...prev, make: value, model: '' }))
    } else {
      setFilters(prev => ({ ...prev, [key]: value }))
    }
    setPage(1)
  }

  const handleMultiFilterChange = (key: string, values: string[]) => {
    setFilters(prev => ({ ...prev, [key]: values }))
    setPage(1)
  }

  const clearFilters = () => {
    setFilters({ q: '', category: '', make: '', model: '', city: '', fuel: [], transmission: [], bodyType: [], color: [], yearFrom: '', yearTo: '', priceFrom: '', priceTo: '', mileageFrom: '', mileageTo: '', sort: 'newest' })
    setPage(1)
  }

  const activeFilterCount = Object.entries(filters).filter(([k, v]) => {
    if (k === 'sort') return false
    if (Array.isArray(v)) return v.length > 0
    return !!v
  }).length

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="max-w-[1280px] mx-auto px-6 py-6 flex-1 w-full">
        <FadeIn>
          <div className="flex items-center justify-between mb-4">
            <h1 className="font-display text-2xl font-bold tracking-tight">{t('listings')}</h1>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="md:hidden">
                <SlidersHorizontal className="h-4 w-4 mr-1" />
                {activeFilterCount > 0 && <span className="bg-primary text-primary-foreground text-xs rounded-full px-1.5 ml-1">{activeFilterCount}</span>}
              </Button>
              <span className="text-sm text-muted-foreground">{total} {t('results')}</span>
            </div>
          </div>
        </FadeIn>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Filters sidebar */}
          <div className={`${showFilters ? 'block' : 'hidden'} md:block w-full md:w-64 shrink-0 space-y-3`}>
            <div className="space-y-3 bg-card rounded-xl border p-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('searchPlaceholder')}
                  value={filters.q}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('q', e.target.value)}
                  className="pl-9"
                  size="sm"
                />
              </div>
              {/* Category */}
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={filters.category} onChange={e => handleFilterChange('category', e.target.value)}>
                <option value="">{t('allCategories')}</option>
                {(categories ?? []).map((c: any) => <option key={c?.id} value={c?.id}>{lang === 'sk' ? c?.nameSk : c?.nameEn}</option>)}
              </select>
              {/* Make */}
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={filters.make} onChange={e => handleFilterChange('make', e.target.value)}>
                <option value="">{t('allMakes')}</option>
                {(makes ?? []).map((m: any) => <option key={m?.id} value={m?.id}>{m?.name}</option>)}
              </select>
              {/* Model */}
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={filters.model} onChange={e => handleFilterChange('model', e.target.value)} disabled={!filters.make}>
                <option value="">{t('allModels')}</option>
                {(models ?? []).map((m: any) => <option key={m?.id} value={m?.id}>{m?.name}</option>)}
              </select>
              {/* Price range */}
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder={t('priceFrom')} type="number" value={filters.priceFrom} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('priceFrom', e.target.value)} size="sm" />
                <Input placeholder={t('priceTo')} type="number" value={filters.priceTo} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('priceTo', e.target.value)} size="sm" />
              </div>
              {/* Year range */}
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder={t('yearFrom')} type="number" value={filters.yearFrom} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('yearFrom', e.target.value)} size="sm" />
                <Input placeholder={t('yearTo')} type="number" value={filters.yearTo} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('yearTo', e.target.value)} size="sm" />
              </div>
              {/* Mileage range */}
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder={t('mileageFrom')} type="number" value={filters.mileageFrom} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('mileageFrom', e.target.value)} size="sm" />
                <Input placeholder={t('mileageTo')} type="number" value={filters.mileageTo} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('mileageTo', e.target.value)} size="sm" />
              </div>
              {/* Fuel - multi-select */}
              <MultiSelectFilter
                label={t('allFuels')}
                options={FUEL_TYPES.map(f => ({ value: f, label: t(f as TranslationKey) }))}
                selected={filters.fuel}
                onChange={(vals) => handleMultiFilterChange('fuel', vals)}
              />
              {/* Transmission - multi-select */}
              <MultiSelectFilter
                label={t('allTransmissions')}
                options={TRANS_TYPES.map(tr => ({ value: tr, label: t(tr as TranslationKey) }))}
                selected={filters.transmission}
                onChange={(vals) => handleMultiFilterChange('transmission', vals)}
              />
              {/* Body type - multi-select */}
              <MultiSelectFilter
                label={t('allBodyTypes' as TranslationKey)}
                options={BODY_TYPES.map(b => ({ value: b, label: t((BODY_TYPE_KEYS[b] ?? b) as TranslationKey) }))}
                selected={filters.bodyType}
                onChange={(vals) => handleMultiFilterChange('bodyType', vals)}
              />
              {/* Color - multi-select */}
              <MultiSelectFilter
                label={t('allColors' as TranslationKey)}
                options={COLORS.map(c => ({ value: c, label: t((COLOR_KEYS[c] ?? c) as TranslationKey) }))}
                selected={filters.color}
                onChange={(vals) => handleMultiFilterChange('color', vals)}
              />
              {/* City */}
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={filters.city} onChange={e => handleFilterChange('city', e.target.value)}>
                <option value="">{t('allCities')}</option>
                {(cities ?? []).map((c: any) => <option key={c?.id} value={c?.id}>{c?.name}</option>)}
              </select>
              {/* Sort */}
              <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={filters.sort} onChange={e => handleFilterChange('sort', e.target.value)}>
                <option value="newest">{t('newest')}</option>
                <option value="priceAsc">{t('priceAsc')}</option>
                <option value="priceDesc">{t('priceDesc')}</option>
                <option value="mileageAsc">{t('mileageAsc')}</option>
                <option value="yearDesc">{t('yearDesc')}</option>
              </select>
              {activeFilterCount > 0 && (
                <Button variant="ghost" size="sm" className="w-full text-destructive" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-1" />{t('clearFilters')}
                </Button>
              )}
            </div>
          </div>

          {/* Results */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-card rounded-xl h-64 animate-pulse" />
                ))}
              </div>
            ) : (listings ?? []).length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">{t('noResults')}</div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(listings ?? []).map((listing: any) => (
                    <ListingCard key={listing?.id} listing={listing} />
                  ))}
                </div>
                {total > page * 20 && (
                  <div className="text-center mt-6">
                    <Button variant="outline" onClick={() => setPage(p => p + 1)}>
                      {t('loadMore')}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {/* Direct ad campaign - inline */}
      <section className="max-w-[1280px] mx-auto px-6 pb-4">
        <DirectAdBanner position="BANNER_INLINE" />
      </section>
      {/* Ad Network - inline position */}
      <section className="max-w-[1280px] mx-auto px-6 pb-6">
        <AdNetworkUnit position="inline" />
      </section>
      <AppFooter />
    </div>
  )
}
