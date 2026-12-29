'use client'

import Link from 'next/link'
import { useI18n } from '@/lib/i18n'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { ListingCard } from '@/components/listing-card'
import { Button } from '@/components/ui/button'
import { Search, Car, Bike, Truck, Caravan, ArrowRight, Zap, Bus, Key, Ship, AlertTriangle, Clock, Gamepad2, Plane, Accessibility, ChevronDown, ChevronUp } from 'lucide-react'
import { BannerAd } from '@/components/banner-ad'
import { AdNetworkUnit } from '@/components/ad-network-unit'
import { DirectAdBanner } from '@/components/direct-ad-banner'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { TranslationKey } from '@/lib/i18n'

const categoryIcons: Record<string, any> = {
  cars: Car, suv: Car, electric: Zap, motorcycles: Bike,
  minivan: Bus, commercial: Truck, trucks: Truck, rental: Key,
  boats: Ship, damaged: AlertTriangle, caravans: Caravan,
  classic: Clock, atv: Gamepad2, utv: Gamepad2,
  aircraft: Plane, disabled: Accessibility,
}

export function HomeClient({
  categories,
  latestListings,
  activeCount,
}: {
  categories: any[]
  latestListings: any[]
  activeCount: number
}) {
  const { t, lang } = useI18n()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [showAllCats, setShowAllCats] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery?.trim()) {
      router.push(`/listings?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  // Only show categories that have listings, plus always show top 5
  const topSlugs = ['cars', 'suv', 'motorcycles', 'commercial', 'trucks']
  const visibleCategories = showAllCats
    ? categories
    : (categories ?? []).filter((c: any) => topSlugs.includes(c?.slug) || (c?.listingCount ?? 0) > 0)

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />

      {/* Compact search bar — no hero */}
      <section className="bg-secondary">
        <div className="max-w-[1280px] mx-auto px-6 py-6">
          <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder={lang === 'sk' ? 'Zadajte značku, model alebo kľúčové slovo...' : 'Enter make, model or keyword...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 h-10 rounded-lg bg-white text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
              />
            </div>
            <Button type="submit" className="bg-primary hover:bg-[#e56000] text-primary-foreground h-10 px-5 text-sm font-medium">
              {t('search')}
            </Button>
          </form>
          <p className="text-white/50 text-xs mt-2">
            {activeCount?.toLocaleString?.('sk-SK') ?? '0'} {lang === 'sk' ? 'aktívnych inzerátov' : 'active listings'}
          </p>
        </div>
      </section>

      {/* Categories — simple vertical list */}
      <section className="max-w-[1280px] mx-auto px-6 py-6">
        <div className="bg-card border rounded-xl">
          <div className="px-4 py-3 border-b">
            <Link href="/listings" className="flex items-center gap-2">
              <Car className="h-4 w-4 text-primary" />
              <span className="font-semibold text-sm">
                {lang === 'sk' ? 'Vozidlá' : 'Vehicles'}
              </span>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCategories.map((cat: any) => {
              const IconComp = categoryIcons[cat?.slug] ?? Car
              const count = cat?.listingCount ?? 0
              return (
                <Link
                  key={cat?.id}
                  href={`/listings?category=${cat?.id}`}
                  className="flex items-center gap-2 px-4 py-2.5 hover:bg-muted/50 transition-colors text-sm border-b border-border/50 last:border-b-0"
                >
                  <IconComp className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="text-foreground">
                    {lang === 'sk' ? cat?.nameSk : cat?.nameEn}
                  </span>
                  {count > 0 && (
                    <span className="text-muted-foreground text-xs ml-auto">({count?.toLocaleString?.('sk-SK')})</span>
                  )}
                </Link>
              )
            })}
          </div>
          {(categories ?? []).length > visibleCategories.length && (
            <button
              onClick={() => setShowAllCats(!showAllCats)}
              className="w-full px-4 py-2 text-xs text-primary hover:bg-muted/30 transition-colors flex items-center justify-center gap-1 border-t"
            >
              {showAllCats
                ? <>{lang === 'sk' ? 'Zavrieť' : 'Collapse'} <ChevronUp className="h-3.5 w-3.5" /></>
                : <>{lang === 'sk' ? 'Zobraziť všetky kategórie' : 'Show all categories'} <ChevronDown className="h-3.5 w-3.5" /></>
              }
            </button>
          )}
        </div>
      </section>

      {/* Latest listings */}
      <section className="max-w-[1280px] mx-auto px-6 pb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">
            {t('latestListings')}
          </h2>
          <Link href="/listings" className="text-primary text-sm hover:underline flex items-center gap-1">
            {t('browseAll')} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(latestListings ?? []).map((listing: any) => (
            <ListingCard key={listing?.id} listing={listing} />
          ))}
        </div>
        {(latestListings ?? []).length === 0 && (
          <div className="text-center py-10 text-muted-foreground text-sm">
            {t('noResults')}
          </div>
        )}
      </section>

      {/* Ad areas */}
      <section className="max-w-[1280px] mx-auto px-6 pb-4">
        <DirectAdBanner position="BANNER_HEADER" />
      </section>
      <section className="max-w-[1280px] mx-auto px-6 pb-4">
        <BannerAd position="header" />
      </section>
      <section className="max-w-[1280px] mx-auto px-6 pb-8">
        <AdNetworkUnit position="header" />
      </section>

      <AppFooter />
    </div>
  )
}
