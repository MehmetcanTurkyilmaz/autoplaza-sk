'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useI18n, TranslationKey } from '@/lib/i18n'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { FadeIn } from '@/components/ui/animate'
import { toast } from 'sonner'
import { Megaphone, Eye, MousePointerClick, CreditCard, RefreshCw } from 'lucide-react'

type Campaign = {
  id: string
  name: string
  type: string
  status: string
  paymentStatus?: string | null
  priceEur?: number | null
  currency?: string | null
  package?: string | null
  imageUrl?: string | null
  linkUrl?: string | null
  startDate?: string | null
  endDate?: string | null
  impressions: number
  clicks: number
  renewalRequested?: boolean
  listing?: { id: string; title: string } | null
}

function fmtDate(d?: string | null) {
  if (!d) return '-'
  try { return new Date(d).toLocaleDateString('sk-SK', { timeZone: 'UTC' }) } catch { return '-' }
}

export default function AdvertiserDashboard() {
  const { t } = useI18n()
  const { data: session, status } = useSession() || {}
  const router = useRouter()
  const searchParams = useSearchParams()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState<{ imageUrl: string; linkUrl: string }>({ imageUrl: '', linkUrl: '' })
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    fetch('/api/advertiser/campaigns')
      .then(r => r.ok ? r.json() : [])
      .then((d) => setCampaigns(Array.isArray(d) ? d : []))
      .catch(() => setCampaigns([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login?callbackUrl=/advertiser/dashboard')
  }, [status, router])

  useEffect(() => {
    if (session?.user) load()
  }, [session, load])

  useEffect(() => {
    if (searchParams?.get('ad_success') === '1') {
      toast.success(t('adPaySuccess' as TranslationKey))
      router.replace('/advertiser/dashboard')
    }
  }, [searchParams, router, t])

  const startEdit = (c: Campaign) => {
    setEditing(c.id)
    setForm({ imageUrl: c.imageUrl || '', linkUrl: c.linkUrl || '' })
  }

  const save = async (id: string) => {
    setSaving(true)
    try {
      const res = await fetch('/api/advertiser/campaigns', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, imageUrl: form.imageUrl, linkUrl: form.linkUrl }),
      })
      if (res.ok) {
        toast.success(t('advSaved' as TranslationKey))
        setEditing(null)
        load()
      } else {
        const d = await res.json().catch(() => ({}))
        toast.error(d.error === 'Invalid image URL' || d.error === 'Invalid link URL' ? t('advInvalidUrl' as TranslationKey) : t('error'))
      }
    } catch { toast.error(t('error')) }
    setSaving(false)
  }

  const requestRenewal = async (id: string) => {
    try {
      const res = await fetch('/api/advertiser/campaigns', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, requestRenewal: true }),
      })
      if (res.ok) { toast.success(t('advRenewalRequestedToast' as TranslationKey)); load() }
      else toast.error(t('error'))
    } catch { toast.error(t('error')) }
  }

  const statusLabel = (s: string) => {
    const map: Record<string, TranslationKey> = {
      ACTIVE: 'advActive', EXPIRED: 'advExpired', PENDING: 'advPending',
      PAUSED: 'advPaused', REJECTED: 'advRejected',
    }
    return map[s] ? t(map[s]) : s
  }
  const statusColor = (s: string) => {
    switch (s) {
      case 'ACTIVE': return 'bg-green-100 text-green-700'
      case 'EXPIRED': return 'bg-gray-100 text-gray-600'
      case 'PENDING': return 'bg-amber-100 text-amber-700'
      case 'REJECTED': return 'bg-red-100 text-red-700'
      default: return 'bg-blue-100 text-blue-700'
    }
  }
  const payLabel = (p?: string | null) => {
    if (p === 'paid') return t('advPaid' as TranslationKey)
    if (p === 'failed') return t('advFailed' as TranslationKey)
    return t('advUnpaid' as TranslationKey)
  }
  const payColor = (p?: string | null) => p === 'paid' ? 'text-green-700' : p === 'failed' ? 'text-red-700' : 'text-amber-700'

  if (status === 'loading') return <div className="min-h-screen flex items-center justify-center">{t('loading')}</div>

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="max-w-[1080px] mx-auto px-6 py-8 flex-1 w-full">
        <FadeIn>
          <div className="flex items-center justify-between mb-2 flex-wrap gap-3">
            <h1 className="font-display text-2xl font-bold tracking-tight">{t('advDashTitle' as TranslationKey)}</h1>
            <Button variant="outline" onClick={() => router.push('/advertise')}>{t('advBrowsePackages' as TranslationKey)}</Button>
          </div>
          <p className="text-sm text-muted-foreground mb-6">{t('advDashSubtitle' as TranslationKey)}</p>

          {loading ? (
            <div className="py-16 text-center text-muted-foreground">{t('loading')}</div>
          ) : campaigns.length === 0 ? (
            <Card className="p-10 text-center">
              <Megaphone className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground mb-4">{t('advNoCampaigns' as TranslationKey)}</p>
              <Button className="bg-primary text-primary-foreground" onClick={() => router.push('/advertise')}>{t('advBrowsePackages' as TranslationKey)}</Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {campaigns.map((c) => (
                <Card key={c.id} className="p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-bold truncate">{c.name}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor(c.status)}`}>{statusLabel(c.status)}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {c.package ? `${c.package} · ` : ''}{c.type}
                        {c.listing ? ` · ${c.listing.title}` : ''}
                      </p>
                    </div>
                    <div className="text-right text-sm">
                      <div className="flex items-center gap-1 justify-end">
                        <CreditCard className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-muted-foreground">{t('advPaymentStatus' as TranslationKey)}:</span>
                        <span className={`font-semibold ${payColor(c.paymentStatus)}`}>{payLabel(c.paymentStatus)}</span>
                      </div>
                      {typeof c.priceEur === 'number' && c.priceEur > 0 && (
                        <p className="text-muted-foreground mt-0.5">{t('advAmount' as TranslationKey)}: {c.priceEur.toFixed(0)} €</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-sm">
                    <div className="bg-muted/40 rounded-lg p-3">
                      <div className="flex items-center gap-1 text-muted-foreground text-xs mb-1"><Eye className="h-3.5 w-3.5" />{t('advImpressions' as TranslationKey)}</div>
                      <p className="font-bold">{c.impressions ?? 0}</p>
                    </div>
                    <div className="bg-muted/40 rounded-lg p-3">
                      <div className="flex items-center gap-1 text-muted-foreground text-xs mb-1"><MousePointerClick className="h-3.5 w-3.5" />{t('advClicks' as TranslationKey)}</div>
                      <p className="font-bold">{c.clicks ?? 0}</p>
                    </div>
                    <div className="bg-muted/40 rounded-lg p-3">
                      <div className="text-muted-foreground text-xs mb-1">{t('advStarts' as TranslationKey)}</div>
                      <p className="font-bold">{fmtDate(c.startDate)}</p>
                    </div>
                    <div className="bg-muted/40 rounded-lg p-3">
                      <div className="text-muted-foreground text-xs mb-1">{t('advExpires' as TranslationKey)}</div>
                      <p className="font-bold">{fmtDate(c.endDate)}</p>
                    </div>
                  </div>

                  {editing === c.id ? (
                    <div className="mt-4 space-y-3 border-t pt-4">
                      <div>
                        <label className="text-sm font-medium block mb-1">{t('advImageUrl' as TranslationKey)}</label>
                        <Input value={form.imageUrl} onChange={(e) => setForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="https://..." />
                      </div>
                      <div>
                        <label className="text-sm font-medium block mb-1">{t('advLinkUrl' as TranslationKey)}</label>
                        <Input value={form.linkUrl} onChange={(e) => setForm(f => ({ ...f, linkUrl: e.target.value }))} placeholder="https://..." />
                      </div>
                      <div className="flex gap-2">
                        <Button className="bg-primary text-primary-foreground" disabled={saving} onClick={() => save(c.id)}>{saving ? t('loading') : t('advSave' as TranslationKey)}</Button>
                        <Button variant="ghost" onClick={() => setEditing(null)}>{t('cancel')}</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                      <Button variant="outline" size="sm" onClick={() => startEdit(c)}>{t('advEditAd' as TranslationKey)}</Button>
                      {c.renewalRequested ? (
                        <span className="text-sm text-muted-foreground inline-flex items-center gap-1 px-2"><RefreshCw className="h-3.5 w-3.5" />{t('advRenewalRequested' as TranslationKey)}</span>
                      ) : (
                        <Button variant="ghost" size="sm" onClick={() => requestRenewal(c.id)}><RefreshCw className="h-3.5 w-3.5 mr-1" />{t('advRequestRenewal' as TranslationKey)}</Button>
                      )}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </FadeIn>
      </div>
      <AppFooter />
    </div>
  )
}
