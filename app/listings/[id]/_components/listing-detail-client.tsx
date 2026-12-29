'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useSession } from 'next-auth/react'
import { useI18n } from '@/lib/i18n'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { AdNetworkUnit } from '@/components/ad-network-unit'
import { DirectAdBanner } from '@/components/direct-ad-banner'
import { ListingCard } from '@/components/listing-card'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FadeIn, SlideIn } from '@/components/ui/animate'
import { SafeDate } from '@/components/safe-format'
import { toast } from 'sonner'
import type { TranslationKey } from '@/lib/i18n'
import {
  Heart, Phone, MessageSquare, Flag, ChevronLeft, ChevronRight,
  Calendar, Gauge, Fuel, Settings, Eye, User, MapPin, Hash, Maximize2, X
} from 'lucide-react'

export function ListingDetailClient({ listing, similar }: { listing: any; similar: any[] }) {
  const { t, lang } = useI18n()
  const { data: session } = useSession()
  const [currentImage, setCurrentImage] = useState(0)
  const [showPhone, setShowPhone] = useState(false)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [isFav, setIsFav] = useState(false)
  const [showReport, setShowReport] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [lightbox, setLightbox] = useState(false)

  const images = listing?.images ?? []
  const bucketBase = `https://${process.env.NEXT_PUBLIC_AWS_BUCKET ?? 'abacusai-apps-b2d93be8025bce092cbb16ec-us-west-2'}.s3.us-west-2.amazonaws.com`

  const getImageUrl = (img: any) => {
    if (!img?.cloudStoragePath) return '/placeholder-car.svg'
    if (img?.cloudStoragePath?.startsWith('http')) return img.cloudStoragePath
    return `${bucketBase}/${encodeURIComponent(img.cloudStoragePath).replace(/%2F/g, '/')}`
  }

  // Increment view count
  useEffect(() => {
    fetch(`/api/listings/${listing?.id}/view`, { method: 'POST' }).catch(() => {})
  }, [listing?.id])

  const handleSendMessage = async () => {
    if (!message?.trim() || !session?.user) return
    setSending(true)
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId: listing?.id, content: message }),
      })
      if (res.ok) {
        toast.success(t('success'))
        setMessage('')
      }
    } catch { toast.error(t('error')) }
    setSending(false)
  }

  const toggleFavorite = async () => {
    if (!session?.user) return
    try {
      if (isFav) {
        await fetch('/api/favorites', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ listingId: listing?.id }) })
        setIsFav(false)
      } else {
        await fetch('/api/favorites', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ listingId: listing?.id }) })
        setIsFav(true)
      }
    } catch {}
  }

  const handleReport = async () => {
    if (!reportReason?.trim()) return
    try {
      await fetch(`/api/listings/${listing?.id}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: reportReason }),
      })
      toast.success(t('reportSubmitted'))
      setShowReport(false)
      setReportReason('')
    } catch { toast.error(t('error')) }
  }

  const specs = [
    { label: t('make'), value: listing?.make?.name },
    { label: t('model'), value: listing?.model?.name },
    { label: t('year'), value: listing?.year },
    { label: t('mileage'), value: listing?.mileage ? `${(listing.mileage as number)?.toLocaleString?.('sk-SK') ?? '0'} ${t('km')}` : null },
    { label: t('fuel'), value: listing?.fuelType ? t(listing.fuelType as TranslationKey) : null },
    { label: t('transmission'), value: listing?.transmission ? t(listing.transmission as TranslationKey) : null },
    { label: t('engineSize'), value: listing?.engineSize ? `${listing.engineSize} ${t('ccm')}` : null },
    { label: t('power'), value: listing?.power ? `${listing.power} ${t('kw')}` : null },
    { label: t('bodyType'), value: listing?.bodyType },
    { label: t('color'), value: listing?.color },
    { label: t('doors'), value: listing?.doors },
    { label: t('seats'), value: listing?.seats },
    { label: t('damaged'), value: listing?.damaged ? t('yes') : t('no') },
    { label: t('firstRegCountry'), value: listing?.firstRegCountry },
    { label: t('stkValid'), value: listing?.stkValidUntil },
  ].filter(s => s.value != null && s.value !== '')

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="max-w-[1280px] mx-auto px-6 py-6 flex-1 w-full">
        <FadeIn>
          {/* Image gallery */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {/* Main image */}
              <div className="relative aspect-[16/10] bg-muted rounded-xl overflow-hidden cursor-pointer" onClick={() => setLightbox(true)}>
                {images.length > 0 ? (
                  <Image
                    src={getImageUrl(images[currentImage])}
                    alt={listing?.title ?? 'Vehicle'}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    priority
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">No image</div>
                )}
                {images.length > 1 && (
                  <>
                    <button className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2 hover:bg-black/70" onClick={(e) => { e.stopPropagation(); setCurrentImage(i => i > 0 ? i - 1 : images.length - 1) }}>
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2 hover:bg-black/70" onClick={(e) => { e.stopPropagation(); setCurrentImage(i => i < images.length - 1 ? i + 1 : 0) }}>
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
                <button className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-2 hover:bg-black/70" onClick={(e) => { e.stopPropagation(); setLightbox(true) }}>
                  <Maximize2 className="h-4 w-4" />
                </button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                  {currentImage + 1} / {images.length}
                </div>
              </div>
              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {images.map((img: any, idx: number) => (
                    <button key={img?.id ?? idx} onClick={() => setCurrentImage(idx)} className={`relative w-20 h-14 rounded overflow-hidden shrink-0 border-2 ${idx === currentImage ? 'border-primary' : 'border-transparent'}`}>
                      <Image src={getImageUrl(img)} alt="" fill className="object-cover" sizes="80px" />
                    </button>
                  ))}
                </div>
              )}

              {/* Specs */}
              <Card className="p-4">
                <h2 className="font-display font-bold text-lg mb-3 text-foreground">{t('description')}</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                  {specs.map((s, i) => (
                    <div key={i} className="bg-muted rounded-md p-2">
                      <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
                      <p className="text-sm font-semibold text-foreground">
                        {s.label === t('stkValid') ? (
                          <SafeDate date={s.value as string} options={{ dateStyle: 'medium' }} />
                        ) : (
                          String(s.value)
                        )}
                      </p>
                    </div>
                  ))}
                </div>
                {listing?.description && (
                  <div className="prose prose-sm max-w-none">
                    <p className="whitespace-pre-wrap text-foreground">{listing.description}</p>
                  </div>
                )}
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <Card className="p-4">
                <h1 className="font-display font-bold text-xl mb-2 text-foreground">{listing?.title}</h1>
                <p className="font-display font-bold text-foreground text-2xl mb-3">
                  {(listing?.price ?? 0)?.toLocaleString?.('sk-SK') ?? '0'} €
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant="secondary"><Calendar className="h-3 w-3 mr-1" />{listing?.year}</Badge>
                  <Badge variant="secondary"><Gauge className="h-3 w-3 mr-1" />{(listing?.mileage ?? 0)?.toLocaleString?.('sk-SK') ?? '0'} {t('km')}</Badge>
                  <Badge variant="secondary"><Fuel className="h-3 w-3 mr-1" />{t((listing?.fuelType ?? 'OTHER') as TranslationKey)}</Badge>
                  <Badge variant="secondary"><Settings className="h-3 w-3 mr-1" />{t((listing?.transmission ?? 'MANUAL') as TranslationKey)}</Badge>
                  <Badge variant="secondary"><MapPin className="h-3 w-3 mr-1" />{listing?.city?.name}</Badge>
                </div>
                <div className="text-xs text-muted-foreground space-y-1 mb-4">
                  <p className="flex items-center gap-1"><Hash className="h-3 w-3" />{t('listingId')}: {listing?.id?.slice?.(0, 8)}</p>
                  <p className="flex items-center gap-1"><Calendar className="h-3 w-3" />{t('publishedAt')}: <SafeDate date={listing?.createdAt} options={{ dateStyle: 'medium' }} /></p>
                  <p className="flex items-center gap-1"><Eye className="h-3 w-3" />{t('views')}: {listing?.viewCount ?? 0}</p>
                </div>

                {session?.user && (
                  <Button variant="outline" size="sm" className={`w-full mb-2 ${isFav ? 'text-primary border-primary' : ''}`} onClick={toggleFavorite}>
                    <Heart className={`h-4 w-4 mr-1 ${isFav ? 'fill-primary' : ''}`} />
                    {isFav ? t('removeFromFavorites') : t('addToFavorites')}
                  </Button>
                )}
              </Card>

              {/* Seller */}
              <Card className="p-4">
                <h3 className="font-display font-semibold mb-2 text-foreground">{t('seller')}</h3>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                    <User className="h-5 w-5 text-secondary-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{listing?.user?.name ?? t('privateSeller')}</p>
                    <p className="text-xs text-muted-foreground">Člen od <SafeDate date={listing?.user?.createdAt} options={{ year: 'numeric', month: 'short' }} /></p>
                  </div>
                </div>
                {listing?.user?.phone && (
                  showPhone ? (
                    <a href={`tel:${listing.user.phone}`} className="flex items-center justify-center gap-1 w-full mb-2 h-9 rounded-lg border text-sm font-medium hover:bg-muted transition-colors">
                      <Phone className="h-4 w-4" />
                      <span suppressHydrationWarning>{listing.user.phone}</span>
                    </a>
                  ) : (
                    <Button variant="outline" size="sm" className="w-full mb-2" onClick={() => setShowPhone(true)}>
                      <Phone className="h-4 w-4 mr-1" />
                      {t('showPhone')}
                    </Button>
                  )
                )}
              </Card>

              {/* Send message */}
              {session?.user && session.user.id !== listing?.user?.id && (
                <Card className="p-4">
                  <h3 className="font-display font-semibold mb-2">{t('sendMessage')}</h3>
                  <textarea
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm mb-2 min-h-[80px]"
                    placeholder={t('messagePlaceholder')}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <Button className="w-full bg-primary text-primary-foreground" onClick={handleSendMessage} disabled={sending || !message?.trim()}>
                    <MessageSquare className="h-4 w-4 mr-1" />{t('sendMessage')}
                  </Button>
                </Card>
              )}

              {/* Sidebar ad */}
              <div className="mt-4">
                <DirectAdBanner position="BANNER_INLINE" />
              </div>

              {/* Report */}
              {session?.user && (
                <div>
                  <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setShowReport(!showReport)}>
                    <Flag className="h-4 w-4 mr-1" />{t('reportListing')}
                  </Button>
                  {showReport && (
                    <Card className="p-3 mt-2">
                      <textarea
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm mb-2 min-h-[60px]"
                        placeholder={t('reportReason')}
                        value={reportReason}
                        onChange={(e) => setReportReason(e.target.value)}
                      />
                      <Button size="sm" className="bg-destructive text-white" onClick={handleReport}>{t('send')}</Button>
                    </Card>
                  )}
                </div>
              )}
            </div>
          </div>
        </FadeIn>

        {/* Ad banner between content and similar */}
        <section className="mt-8">
          <DirectAdBanner position="BANNER_HEADER" />
        </section>

        {/* Similar listings */}
        {(similar ?? []).length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-xl font-bold tracking-tight mb-4">{t('similarListings')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(similar ?? []).map((s: any) => <ListingCard key={s?.id} listing={s} />)}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={() => setLightbox(false)}>
          <button className="absolute top-4 right-4 text-white" onClick={() => setLightbox(false)}><X className="h-8 w-8" /></button>
          {images.length > 0 && (
            <div className="relative w-full max-w-4xl aspect-[16/10]" onClick={e => e.stopPropagation()}>
              <Image src={getImageUrl(images[currentImage])} alt="" fill className="object-contain" sizes="100vw" />
              {images.length > 1 && (
                <>
                  <button className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/20 text-white rounded-full p-3" onClick={() => setCurrentImage(i => i > 0 ? i - 1 : images.length - 1)}>
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/20 text-white rounded-full p-3" onClick={() => setCurrentImage(i => i < images.length - 1 ? i + 1 : 0)}>
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Ad Network - sidebar position */}
      <section className="max-w-[1280px] mx-auto px-6 pb-6">
        <AdNetworkUnit position="sidebar" />
      </section>
      <AppFooter />
    </div>
  )
}
