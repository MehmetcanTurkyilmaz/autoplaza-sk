'use client'

import Link from 'next/link'
import { Car } from 'lucide-react'
import { useI18n } from '@/lib/i18n'

export function AppFooter() {
  const { t } = useI18n()
  const year = 2026
  return (
    <footer className="bg-navy-deep text-white/60 mt-16">
      {/* Lane mark */}
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="h-[3px] flex gap-[18px] overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="w-7 h-full bg-primary rounded-full flex-shrink-0" />
          ))}
        </div>
      </div>
      <div className="max-w-[1280px] mx-auto px-6 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Car className="h-5 w-5 text-primary" />
            <span className="font-display font-extrabold text-white" style={{ fontStretch: '112%' }}>AutoPlaza<span className="text-primary">.sk</span></span>
          </div>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/listings" className="hover:text-white transition-colors">{t('listings')}</Link>
            <Link href="/create-listing" className="hover:text-white transition-colors">{t('addListing')}</Link>
          </nav>
          <p className="text-xs">
            © {year} AutoPlaza.sk. {t('allRightsReserved')}.
          </p>
        </div>
      </div>
    </footer>
  )
}
