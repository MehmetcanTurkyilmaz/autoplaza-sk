'use client'

import { useEffect, useState, useRef } from 'react'
import { useI18n } from '@/lib/i18n'
import type { TranslationKey } from '@/lib/i18n'
import Link from 'next/link'
import { Megaphone, TrendingUp, LayoutDashboard } from 'lucide-react'

interface AdNetworkConfig {
  isEnabled: boolean
  network: string
  publisherId: string
  autoAdsEnabled: boolean
  headerSlotId: string
  sidebarSlotId: string
  inlineSlotId: string
  scriptSnippet: string
}

type AdPosition = 'header' | 'sidebar' | 'inline'

const positionToSlot = (config: AdNetworkConfig, position: AdPosition): string => {
  if (position === 'header') return config?.headerSlotId ?? ''
  if (position === 'sidebar') return config?.sidebarSlotId ?? ''
  return config?.inlineSlotId ?? ''
}

const positionFormats: Record<AdPosition, { width: number; height: number; format: string }> = {
  header: { width: 728, height: 90, format: 'auto' },
  sidebar: { width: 300, height: 250, format: 'auto' },
  inline: { width: 728, height: 90, format: 'fluid' },
}

function HouseAdCreative({ position }: { position: AdPosition }) {
  const { t } = useI18n()

  if (position === 'header') {
    return (
      <Link href="/pricing" className="block w-full">
        <div className="relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 p-4 md:p-5 shadow-lg hover:shadow-xl transition-shadow">
          <div className="absolute top-2 right-2 bg-black/20 text-white text-[10px] font-medium px-1.5 py-0.5 rounded">
            {t('houseAdLabel' as TranslationKey)}
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex h-12 w-12 items-center justify-center rounded-full bg-white/20 flex-shrink-0">
              <Megaphone className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-bold text-base md:text-lg leading-tight truncate">
                {t('houseHeaderTitle' as TranslationKey)}
              </h3>
              <p className="text-white/80 text-xs md:text-sm mt-0.5 truncate">
                {t('houseHeaderSubtitle' as TranslationKey)}
              </p>
            </div>
            <div className="flex-shrink-0">
              <span className="inline-flex items-center px-4 py-2 rounded-lg bg-white text-orange-600 font-semibold text-sm hover:bg-orange-50 transition-colors">
                {t('houseHeaderCta' as TranslationKey)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    )
  }

  if (position === 'inline') {
    return (
      <Link href="/my-listings" className="block w-full">
        <div className="relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 p-4 md:p-5 shadow-lg hover:shadow-xl transition-shadow">
          <div className="absolute top-2 right-2 bg-black/20 text-white text-[10px] font-medium px-1.5 py-0.5 rounded">
            {t('houseAdLabel' as TranslationKey)}
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex h-12 w-12 items-center justify-center rounded-full bg-white/20 flex-shrink-0">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-bold text-base md:text-lg leading-tight truncate">
                {t('houseInlineTitle' as TranslationKey)}
              </h3>
              <p className="text-white/80 text-xs md:text-sm mt-0.5 truncate">
                {t('houseInlineSubtitle' as TranslationKey)}
              </p>
            </div>
            <div className="flex-shrink-0">
              <span className="inline-flex items-center px-4 py-2 rounded-lg bg-white text-indigo-600 font-semibold text-sm hover:bg-indigo-50 transition-colors">
                {t('houseInlineCta' as TranslationKey)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    )
  }

  // sidebar
  return (
    <Link href="/dealer/dashboard" className="block w-full">
      <div className="relative w-full overflow-hidden rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 p-5 shadow-lg hover:shadow-xl transition-shadow">
        <div className="absolute top-2 right-2 bg-black/20 text-white text-[10px] font-medium px-1.5 py-0.5 rounded">
          {t('houseAdLabel' as TranslationKey)}
        </div>
        <div className="flex flex-col items-center text-center gap-3">
          <div className="h-14 w-14 flex items-center justify-center rounded-full bg-white/20">
            <LayoutDashboard className="h-7 w-7 text-white" />
          </div>
          <div>
            <h3 className="text-white font-bold text-lg leading-tight">
              {t('houseSidebarTitle' as TranslationKey)}
            </h3>
            <p className="text-white/80 text-sm mt-1">
              {t('houseSidebarSubtitle' as TranslationKey)}
            </p>
          </div>
          <span className="inline-flex items-center px-5 py-2.5 rounded-lg bg-white text-teal-600 font-semibold text-sm hover:bg-teal-50 transition-colors">
            {t('houseSidebarCta' as TranslationKey)}
          </span>
        </div>
      </div>
    </Link>
  )
}

export function AdNetworkUnit({ position, className }: { position: AdPosition; className?: string }) {
  const [config, setConfig] = useState<AdNetworkConfig | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const adPushed = useRef(false)

  useEffect(() => {
    fetch('/api/ad-network')
      .then(r => r.json())
      .then(d => setConfig(d))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!config?.isEnabled || adPushed.current) return
    if (config.network === 'ADSENSE') {
      const slotId = positionToSlot(config, position)
      if (!slotId || !config.publisherId) return
      try {
        const w = window as any
        if (w.adsbygoogle) {
          w.adsbygoogle.push({})
          adPushed.current = true
        }
      } catch {}
    }
  }, [config, position])

  if (!config?.isEnabled) return null

  // HOUSE ads — render styled house creatives
  if (config.network === 'HOUSE') {
    return (
      <div className={className ?? 'my-4 flex justify-center'}>
        <div className={position === 'sidebar' ? 'w-full max-w-[300px]' : 'w-full max-w-[728px]'}>
          <HouseAdCreative position={position} />
        </div>
      </div>
    )
  }

  const slotId = positionToSlot(config, position)

  if (config.network === 'ADSENSE') {
    if (!slotId || !config.publisherId) return null
    const fmt = positionFormats[position]
    return (
      <div className={className ?? 'my-4 flex justify-center'} ref={containerRef}>
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: fmt.width, height: fmt.height }}
          data-ad-client={config.publisherId}
          data-ad-slot={slotId}
          data-ad-format={fmt.format}
          data-full-width-responsive="true"
        />
      </div>
    )
  }

  // Generic / Custom networks - render a container for the network script to fill
  return (
    <div
      className={className ?? 'my-4 flex justify-center'}
      ref={containerRef}
      data-ad-position={position}
      id={`ad-network-${position}`}
    />
  )
}