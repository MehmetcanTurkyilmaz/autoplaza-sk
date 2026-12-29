'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Calendar, Fuel, Gauge, MapPin, Settings } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { Badge } from '@/components/ui/badge'
import { SponsoredBadge } from '@/components/sponsored-badge'
import type { TranslationKey } from '@/lib/i18n'

interface ListingCardProps {
  listing: any
}

function PromotedBadge({ until, type }: { until: string; type?: string }) {
  const [show, setShow] = React.useState(false)
  React.useEffect(() => { setShow(new Date(until) > new Date()) }, [until])
  if (!show) return null
  return (
    <div className="absolute top-2 left-2">
      <Badge className="bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5">
        {type === 'top' ? 'TOP' : '★'}
      </Badge>
    </div>
  )
}

export function ListingCard({ listing }: ListingCardProps) {
  const { t } = useI18n()
  const coverImage = listing?.images?.[0]
  const imageUrl = coverImage?.cloudStoragePath
    ? (coverImage.cloudStoragePath.startsWith('http')
      ? coverImage.cloudStoragePath
      : (coverImage.isPublic
        ? `https://${process.env.NEXT_PUBLIC_AWS_BUCKET ?? 'abacusai-apps-b2d93be8025bce092cbb16ec-us-west-2'}.s3.us-west-2.amazonaws.com/${encodeURIComponent(coverImage.cloudStoragePath).replace(/%2F/g, '/')}`
        : '/placeholder-car.svg'))
    : '/placeholder-car.svg'

  return (
    <Link href={`/listings/${listing?.id}`}>
      <div className="bg-card border border-border rounded-xl overflow-hidden h-full hover:shadow-md transition-shadow duration-200">
        <div className="relative aspect-[8/5] bg-muted overflow-hidden">
          <Image
            src={imageUrl}
            alt={listing?.title ?? 'Vehicle'}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          {listing?.status === 'SOLD' && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Badge className="bg-primary text-primary-foreground text-lg px-4 py-1">{t('sold')}</Badge>
            </div>
          )}
          {listing?.promoted && listing?.promotedUntil && (
            <PromotedBadge until={listing.promotedUntil} type={listing.promotionType} />
          )}
        </div>
        <div className="p-4">
          {listing?.sponsored && (
            <div className="mb-1"><SponsoredBadge /></div>
          )}
          <h3 className="font-semibold text-sm line-clamp-1 mb-1">
            {listing?.title}
          </h3>
          <p className="font-display font-bold text-lg tracking-tight mb-3 tabular-nums">
            {(listing?.price ?? 0)?.toLocaleString?.('sk-SK') ?? '0'} €
          </p>
          <div className="border-t border-border pt-3">
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[13px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />{listing?.year}
              </span>
              <span className="flex items-center gap-1.5">
                <Gauge className="h-3.5 w-3.5" />{(listing?.mileage ?? 0)?.toLocaleString?.('sk-SK') ?? '0'} {t('km')}
              </span>
              <span className="flex items-center gap-1.5">
                <Fuel className="h-3.5 w-3.5" />{t((listing?.fuelType ?? 'OTHER') as TranslationKey)}
              </span>
              <span className="flex items-center gap-1.5">
                <Settings className="h-3.5 w-3.5" />{t((listing?.transmission ?? 'MANUAL') as TranslationKey)}
              </span>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1 text-[13px] text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span>{listing?.city?.name ?? ''}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
