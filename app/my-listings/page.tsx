'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/lib/i18n'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { ListingCard } from '@/components/listing-card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FadeIn } from '@/components/ui/animate'
import { toast } from 'sonner'
import type { TranslationKey } from '@/lib/i18n'
import { Plus, Eye, MessageSquare, Edit, Trash2, CheckCircle, XCircle, Rocket, Sparkles } from 'lucide-react'
import Link from 'next/link'

function PromotedBadgeInline({ until, label }: { until: string; label: string }) {
  const [show, setShow] = useState(false)
  const [dateStr, setDateStr] = useState('')
  useEffect(() => {
    const d = new Date(until)
    setShow(d > new Date())
    setDateStr(d.toLocaleDateString('sk-SK'))
  }, [until])
  if (!show) return null
  return <Badge className="bg-yellow-500 text-white">{label} - {dateStr}</Badge>
}

export default function MyListingsPage() {
  const { t } = useI18n()
  const { data: session, status } = useSession()
  const router = useRouter()
  const [listings, setListings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (session?.user) {
      fetch('/api/my-listings').then(r => r.json()).then(d => setListings(d ?? [])).catch(() => setListings([])).finally(() => setLoading(false))
    }
  }, [session])

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      await fetch(`/api/listings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      setListings(prev => (prev ?? []).map((l: any) => l?.id === id ? { ...l, status: newStatus } : l))
      toast.success(t('success'))
    } catch { toast.error(t('error')) }
  }

  const deleteListing = async (id: string) => {
    if (!confirm(t('confirmDelete'))) return
    try {
      await fetch(`/api/listings/${id}`, { method: 'DELETE' })
      setListings(prev => (prev ?? []).filter((l: any) => l?.id !== id))
      toast.success(t('success'))
    } catch { toast.error(t('error')) }
  }

  if (status === 'loading' || loading) return <div className="min-h-screen flex items-center justify-center">{t('loading')}</div>

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="max-w-[1280px] mx-auto px-6 py-6 flex-1 w-full">
        <FadeIn>
          <div className="flex items-center justify-between mb-6">
            <h1 className="font-display text-2xl font-bold tracking-tight">{t('myListings')}</h1>
            <Link href="/create-listing">
              <Button className="bg-primary text-primary-foreground"><Plus className="h-4 w-4 mr-1" />{t('addListing')}</Button>
            </Link>
          </div>
        </FadeIn>
        {(listings ?? []).length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">{t('noResults')}</div>
        ) : (
          <div className="space-y-4">
            {(listings ?? []).map((listing: any) => (
              <div key={listing?.id} className="bg-card rounded-xl border p-4 flex flex-col md:flex-row gap-4">
                <div className="md:w-48">
                  <ListingCard listing={listing} />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={listing?.status === 'ACTIVE' ? 'default' : 'secondary'}>
                        {t((listing?.status ?? 'ACTIVE') as TranslationKey)}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Eye className="h-4 w-4" />{listing?.viewCount ?? 0}</span>
                      <span className="flex items-center gap-1"><MessageSquare className="h-4 w-4" />{listing?._count?.conversations ?? 0}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {listing?.status === 'ACTIVE' && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => updateStatus(listing.id, 'SOLD')}>
                          <CheckCircle className="h-4 w-4 mr-1" />{t('markSold')}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => updateStatus(listing.id, 'INACTIVE')}>
                          <XCircle className="h-4 w-4 mr-1" />{t('deactivate')}
                        </Button>
                      </>
                    )}
                    {listing?.status === 'INACTIVE' && (
                      <Button size="sm" variant="outline" onClick={() => updateStatus(listing.id, 'ACTIVE')}>
                        {t('activate')}
                      </Button>
                    )}
                    {listing?.status === 'ACTIVE' && !listing?.promoted && (
                      <>
                        <Button size="sm" variant="outline" className="border-yellow-500 text-yellow-600 hover:bg-yellow-50" onClick={() => window.location.href = `/api/promote?listingId=${listing.id}&type=top`}>
                          <Rocket className="h-4 w-4 mr-1" />{t('promoteTop' as any)} (5,50 €)
                        </Button>
                        <Button size="sm" variant="outline" className="border-purple-500 text-purple-600 hover:bg-purple-50" onClick={() => window.location.href = `/api/promote?listingId=${listing.id}&type=highlight`}>
                          <Sparkles className="h-4 w-4 mr-1" />{t('promoteHighlight' as any)} (3,50 €)
                        </Button>
                      </>
                    )}
                    {listing?.promoted && listing?.promotedUntil && (
                      <PromotedBadgeInline until={listing.promotedUntil} label={t('promoted' as any)} />
                    )}
                    <Button size="sm" variant="destructive" onClick={() => deleteListing(listing.id)}>
                      <Trash2 className="h-4 w-4 mr-1" />{t('deleteListing')}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <AppFooter />
    </div>
  )
}
