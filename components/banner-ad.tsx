'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'

interface BannerAdProps {
  position: 'header' | 'sidebar' | 'listing_between'
  className?: string
}

export function BannerAd({ position, className = '' }: BannerAdProps) {
  const [banner, setBanner] = useState<any>(null)

  useEffect(() => {
    fetch(`/api/banners?position=${position}`)
      .then(r => r.json())
      .then(banners => {
        if (Array.isArray(banners) && banners.length > 0) {
          setBanner(banners[Math.floor(Math.random() * banners.length)])
        }
      })
      .catch(() => {})
  }, [position])

  if (!banner) return null

  const handleClick = () => {
    fetch('/api/banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bannerId: banner.id }),
    }).catch(() => {})
  }

  return (
    <div className={`banner-ad ${className}`}>
      <a
        href={banner.linkUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        onClick={handleClick}
        className="block relative overflow-hidden rounded-lg"
      >
        <div className="relative w-full" style={{ aspectRatio: position === 'sidebar' ? '1/1' : '728/90' }}>
          <Image
            src={banner.imageUrl}
            alt={banner.altText || 'Advertisement'}
            fill
            className="object-cover"
            sizes={position === 'sidebar' ? '300px' : '728px'}
          />
        </div>
        <span className="absolute bottom-1 right-1 text-[10px] bg-black/50 text-white/70 px-1 rounded">Ad</span>
      </a>
    </div>
  )
}
