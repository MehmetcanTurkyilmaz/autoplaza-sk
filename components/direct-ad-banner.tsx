'use client'

import { useState, useEffect } from 'react'
import { useI18n } from '@/lib/i18n'
import type { TranslationKey } from '@/lib/i18n'

interface Campaign {
  id: string
  name: string
  imageUrl: string | null
  linkUrl: string | null
  type: string
  advertiserName: string
}

export function DirectAdBanner({ position = 'BANNER_HEADER' }: { position?: string }) {
  const { t } = useI18n()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])

  useEffect(() => {
    fetch(`/api/ad-campaigns?type=${position}`)
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setCampaigns(data) })
      .catch(() => {})
  }, [position])

  if (campaigns.length === 0) return null

  const campaign = campaigns[Math.floor(Math.random() * campaigns.length)]
  if (!campaign?.imageUrl) return null

  const handleClick = () => {
    fetch('/api/ad-campaigns', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: campaign.id }) }).catch(() => {})
  }

  return (
    <div className="relative">
      <span className="absolute top-1 right-1 text-[10px] text-muted-foreground/60 bg-background/80 px-1.5 py-0.5 rounded z-10">
        {t('houseAdLabel' as TranslationKey)}
      </span>
      <a
        href={campaign.linkUrl || '#'}
        target="_blank"
        rel="noopener noreferrer sponsored"
        onClick={handleClick}
        className="block"
      >
        <img
          src={campaign.imageUrl}
          alt={campaign.name}
          className={position === 'BANNER_HEADER'
            ? 'w-full h-auto max-h-[120px] object-cover rounded-lg'
            : 'w-full h-auto max-h-[280px] object-cover rounded-lg'
          }
        />
      </a>
    </div>
  )
}
