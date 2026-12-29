'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/lib/i18n'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FadeIn } from '@/components/ui/animate'
import { SafeDate } from '@/components/safe-format'
import { toast } from 'sonner'
import type { TranslationKey } from '@/lib/i18n'
import { Shield, BarChart3, FileText, Users, Flag, Trash2, Ban, CheckCircle, XCircle, Image, Plus, ExternalLink, Eye, MousePointerClick, ToggleLeft, ToggleRight, Globe, Radio, Megaphone, Mail } from 'lucide-react'

export default function AdminPage() {
  const { t } = useI18n()
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<any>(null)
  const [listings, setListings] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [reports, setReports] = useState<any[]>([])
  const [banners, setBanners] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showBannerForm, setShowBannerForm] = useState(false)
  const [bannerForm, setBannerForm] = useState({ position: 'header', imageUrl: '', linkUrl: '', altText: '' })
  const [adNet, setAdNet] = useState<any>(null)
  const [adNetLoading, setAdNetLoading] = useState(false)
  const [campaigns, setCampaigns] = useState<any[]>([])
  const [inquiries, setInquiries] = useState<any[]>([])
  const [showCampaignForm, setShowCampaignForm] = useState(false)
  const [campaignForm, setCampaignForm] = useState({ name: '', advertiserName: '', advertiserEmail: '', type: 'BANNER_HEADER', status: 'ACTIVE', imageUrl: '', linkUrl: '', startDate: '', endDate: '', package: '', priceEur: '', notes: '' })
  const [adNetForm, setAdNetForm] = useState({
    network: 'ADSENSE',
    publisherId: '',
    scriptSnippet: '',
    isEnabled: false,
    autoAdsEnabled: false,
    headerSlotId: '',
    sidebarSlotId: '',
    inlineSlotId: '',
    adsTxtContent: '',
  })

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
    if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/')
  }, [status, session, router])

  useEffect(() => {
    if ((session?.user as any)?.role === 'ADMIN') {
      Promise.all([
        fetch('/api/admin/stats').then(r => r.json()),
        fetch('/api/admin/listings').then(r => r.json()),
        fetch('/api/admin/users').then(r => r.json()),
        fetch('/api/admin/reports').then(r => r.json()),
        fetch('/api/admin/banners').then(r => r.json()),
        fetch('/api/admin/ad-network').then(r => r.json()),
        fetch('/api/admin/ad-campaigns').then(r => r.json()),
        fetch('/api/admin/ad-inquiries').then(r => r.json()),
      ]).then(([s, l, u, r, b, an, camps, inqs]) => {
        setStats(s)
        setListings(l?.listings ?? [])
        setUsers(u ?? [])
        setReports(r ?? [])
        setBanners(Array.isArray(b) ? b : [])
        setCampaigns(Array.isArray(camps) ? camps : [])
        setInquiries(Array.isArray(inqs) ? inqs : [])
        if (an && !an.error) {
          setAdNet(an)
          setAdNetForm({
            network: an.network ?? 'ADSENSE',
            publisherId: an.publisherId ?? '',
            scriptSnippet: an.scriptSnippet ?? '',
            isEnabled: an.isEnabled ?? false,
            autoAdsEnabled: an.autoAdsEnabled ?? false,
            headerSlotId: an.headerSlotId ?? '',
            sidebarSlotId: an.sidebarSlotId ?? '',
            inlineSlotId: an.inlineSlotId ?? '',
            adsTxtContent: an.adsTxtContent ?? '',
          })
        }
      }).catch(() => {}).finally(() => setLoading(false))
    }
  }, [session])

  const addBanner = async () => {
    if (!bannerForm.imageUrl || !bannerForm.linkUrl) { toast.error(t('error')); return }
    try {
      const res = await fetch('/api/admin/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bannerForm),
      })
      const banner = await res.json()
      if (res.ok) {
        setBanners(prev => [...prev, banner])
        setBannerForm({ position: 'header', imageUrl: '', linkUrl: '', altText: '' })
        setShowBannerForm(false)
        toast.success(t('success'))
      } else toast.error(banner.error || t('error'))
    } catch { toast.error(t('error')) }
  }

  const toggleBanner = async (id: string, isActive: boolean) => {
    try {
      await fetch('/api/admin/banners', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: !isActive }),
      })
      setBanners(prev => prev.map(b => b.id === id ? { ...b, isActive: !isActive } : b))
      toast.success(t('success'))
    } catch { toast.error(t('error')) }
  }

  const deleteBanner = async (id: string) => {
    if (!confirm(t('confirmDelete'))) return
    try {
      await fetch('/api/admin/banners', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      setBanners(prev => prev.filter(b => b.id !== id))
      toast.success(t('success'))
    } catch { toast.error(t('error')) }
  }

  const saveAdNetwork = async () => {
    setAdNetLoading(true)
    try {
      const res = await fetch('/api/admin/ad-network', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adNetForm),
      })
      const data = await res.json()
      if (res.ok) {
        setAdNet(data)
        toast.success(t('adNetworkSaved' as TranslationKey))
      } else toast.error(data.error || t('error'))
    } catch { toast.error(t('error')) }
    setAdNetLoading(false)
  }

  const removeListing = async (id: string) => {
    try {
      await fetch(`/api/listings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'REMOVED' }),
      })
      setListings(prev => (prev ?? []).map((l: any) => l?.id === id ? { ...l, status: 'REMOVED' } : l))
      toast.success(t('success'))
    } catch { toast.error(t('error')) }
  }

  const resolveReport = async (id: string, newStatus: string) => {
    try {
      await fetch('/api/admin/reports', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      })
      setReports(prev => (prev ?? []).map((r: any) => r?.id === id ? { ...r, status: newStatus } : r))
      toast.success(t('success'))
    } catch { toast.error(t('error')) }
  }

  if (status === 'loading' || loading) return <div className="min-h-screen flex items-center justify-center">{t('loading')}</div>

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="max-w-[1280px] mx-auto px-6 py-6 flex-1 w-full">
        <FadeIn>
          <h1 className="font-display text-2xl font-bold tracking-tight mb-6">
            <Shield className="inline h-6 w-6 text-primary mr-2" />{t('adminPanel')}
          </h1>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: t('totalListings'), value: stats?.totalListings ?? 0, icon: FileText },
              { label: t('activeListings'), value: stats?.activeListings ?? 0, icon: BarChart3 },
              { label: t('totalUsers'), value: stats?.totalUsers ?? 0, icon: Users },
              { label: t('totalReports'), value: stats?.pendingReports ?? 0, icon: Flag },
            ].map((s, i) => (
              <Card key={i} className="p-4">
                <s.icon className="h-5 w-5 text-primary mb-2" />
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </Card>
            ))}
          </div>

          <Tabs defaultValue="listings">
            <TabsList>
              <TabsTrigger value="listings">{t('listings')}</TabsTrigger>
              <TabsTrigger value="reports">{t('reports')}</TabsTrigger>
              <TabsTrigger value="users">{t('users')}</TabsTrigger>
              <TabsTrigger value="banners">{t('bannerAds' as any)}</TabsTrigger>
              <TabsTrigger value="adnetwork"><Globe className="h-3.5 w-3.5 mr-1 inline" />{t('adNetwork' as TranslationKey)}</TabsTrigger>
              <TabsTrigger value="campaigns"><Megaphone className="h-3.5 w-3.5 mr-1 inline" />{t('adCampaigns' as TranslationKey)}</TabsTrigger>
              <TabsTrigger value="inquiries"><Mail className="h-3.5 w-3.5 mr-1 inline" />{t('adInquiries' as TranslationKey)}</TabsTrigger>
            </TabsList>

            <TabsContent value="listings" className="mt-4">
              <div className="space-y-2">
                {(listings ?? []).map((l: any) => (
                  <Card key={l?.id} className="p-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{l?.title}</p>
                      <p className="text-xs text-muted-foreground">{l?.user?.email} • <SafeDate date={l?.createdAt} options={{ dateStyle: 'short' }} /></p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={l?.status === 'ACTIVE' ? 'default' : 'secondary'}>{t((l?.status ?? 'ACTIVE') as TranslationKey)}</Badge>
                      {l?._count?.reports > 0 && <Badge variant="destructive"><Flag className="h-3 w-3 mr-1" />{l._count.reports}</Badge>}
                      {l?.status === 'ACTIVE' && (
                        <Button size="sm" variant="destructive" onClick={() => removeListing(l.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="reports" className="mt-4">
              <div className="space-y-2">
                {(reports ?? []).map((r: any) => (
                  <Card key={r?.id} className="p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-medium text-sm">{r?.listing?.title}</p>
                        <p className="text-xs text-muted-foreground">{r?.reporter?.email}</p>
                      </div>
                      <Badge variant={r?.status === 'PENDING' ? 'destructive' : 'secondary'}>
                        {t((r?.status ?? 'PENDING') as TranslationKey)}
                      </Badge>
                    </div>
                    <p className="text-sm mb-2">{r?.reason}</p>
                    {r?.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="default" onClick={() => resolveReport(r.id, 'RESOLVED')}>
                          <CheckCircle className="h-3 w-3 mr-1" />{t('resolve')}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => resolveReport(r.id, 'DISMISSED')}>
                          <XCircle className="h-3 w-3 mr-1" />{t('dismiss')}
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => r?.listing?.id && removeListing(r.listing.id)}>
                          <Trash2 className="h-3 w-3 mr-1" />{t('removeListing')}
                        </Button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="users" className="mt-4">
              <div className="space-y-2">
                {(users ?? []).map((u: any) => (
                  <Card key={u?.id} className="p-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{u?.name ?? u?.email}</p>
                      <p className="text-xs text-muted-foreground">{u?.email} • {u?._count?.listings ?? 0} {t('listings')}</p>
                    </div>
                    <Badge variant={u?.role === 'ADMIN' ? 'default' : 'secondary'}>{u?.role}</Badge>
                  </Card>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="banners" className="mt-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">{t('bannerAds' as any)}</h3>
                <Button size="sm" onClick={() => setShowBannerForm(!showBannerForm)}>
                  <Plus className="h-4 w-4 mr-1" />{t('addBanner' as any)}
                </Button>
              </div>

              {showBannerForm && (
                <Card className="p-4 mb-4 space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t('bannerPosition' as any)}</label>
                    <select value={bannerForm.position} onChange={e => setBannerForm(f => ({ ...f, position: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                      <option value="header">{t('bannerHeader' as any)}</option>
                      <option value="sidebar">{t('bannerSidebar' as any)}</option>
                      <option value="listing_between">{t('bannerInline' as any)}</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t('bannerImageUrl' as any)}</label>
                    <input type="url" value={bannerForm.imageUrl} onChange={e => setBannerForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="https://..." className="w-full border rounded-md px-3 py-2 text-sm bg-background" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t('bannerLinkUrl' as any)}</label>
                    <input type="url" value={bannerForm.linkUrl} onChange={e => setBannerForm(f => ({ ...f, linkUrl: e.target.value }))} placeholder="https://..." className="w-full border rounded-md px-3 py-2 text-sm bg-background" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Alt text</label>
                    <input type="text" value={bannerForm.altText} onChange={e => setBannerForm(f => ({ ...f, altText: e.target.value }))} placeholder="Reklam açıklaması" className="w-full border rounded-md px-3 py-2 text-sm bg-background" />
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={addBanner}>{t('save')}</Button>
                    <Button size="sm" variant="ghost" onClick={() => setShowBannerForm(false)}>{t('cancel')}</Button>
                  </div>
                </Card>
              )}

              {banners.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">{t('noResults')}</div>
              ) : (
                <div className="space-y-2">
                  {banners.map((b: any) => (
                    <Card key={b.id} className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-20 h-12 bg-muted rounded overflow-hidden relative">
                            {b.imageUrl && <img src={b.imageUrl} alt={b.altText || 'Banner'} className="w-full h-full object-cover" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-[10px]">
                                {b.position === 'header' ? t('bannerHeader' as any) : b.position === 'sidebar' ? t('bannerSidebar' as any) : t('bannerInline' as any)}
                              </Badge>
                              <Badge variant={b.isActive ? 'default' : 'secondary'} className="text-[10px]">
                                {b.isActive ? t('bannerActive' as any) : 'Inactive'}
                              </Badge>
                            </div>
                            <a href={b.linkUrl} target="_blank" rel="noopener" className="text-xs text-primary hover:underline flex items-center gap-1 mt-1">
                              <ExternalLink className="h-3 w-3" />{b.linkUrl?.substring(0, 40)}...
                            </a>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                              <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{b.impressions ?? 0} {t('bannerImpressions' as any)}</span>
                              <span className="flex items-center gap-1"><MousePointerClick className="h-3 w-3" />{b.clicks ?? 0} {t('bannerClicks' as any)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost" onClick={() => toggleBanner(b.id, b.isActive)} title={b.isActive ? 'Deactivate' : 'Activate'}>
                            {b.isActive ? <ToggleRight className="h-4 w-4 text-green-500" /> : <ToggleLeft className="h-4 w-4 text-muted-foreground" />}
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => deleteBanner(b.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="adnetwork" className="mt-4">
              <Card className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Radio className="h-4 w-4 text-primary" />
                    {t('adNetworkSettings' as TranslationKey)}
                  </h3>
                  <Badge variant={adNetForm.isEnabled ? 'default' : 'secondary'}>
                    {adNetForm.isEnabled && adNetForm.network === 'HOUSE'
                      ? t('houseNetworkActive' as TranslationKey)
                      : adNetForm.isEnabled
                        ? t('adNetworkActive' as TranslationKey)
                        : t('adNetworkInactive' as TranslationKey)}
                  </Badge>
                </div>

                {/* Network select */}
                <div>
                  <label className="text-sm font-medium mb-1 block">{t('adNetworkNetwork' as TranslationKey)}</label>
                  <select value={adNetForm.network} onChange={e => setAdNetForm(f => ({ ...f, network: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                    <option value="HOUSE">{t('houseAds' as TranslationKey)}</option>
                    <option value="ADSENSE">Google AdSense</option>
                    <option value="ADSTERRA">Adsterra</option>
                    <option value="PROPELLERADS">PropellerAds</option>
                    <option value="EZOIC">Ezoic</option>
                    <option value="CUSTOM">Custom</option>
                  </select>
                </div>

                {/* Publisher ID - hidden for HOUSE */}
                {adNetForm.network !== 'HOUSE' && (
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t('adNetworkPublisherId' as TranslationKey)}</label>
                    <input type="text" value={adNetForm.publisherId} onChange={e => setAdNetForm(f => ({ ...f, publisherId: e.target.value }))} placeholder="pub-1234567890123456" className="w-full border rounded-md px-3 py-2 text-sm bg-background font-mono" />
                  </div>
                )}

                {/* Toggle row */}
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={adNetForm.isEnabled} onChange={e => setAdNetForm(f => ({ ...f, isEnabled: e.target.checked }))} className="rounded border-gray-300" />
                    {t('adNetworkEnabled' as TranslationKey)}
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={adNetForm.autoAdsEnabled} onChange={e => setAdNetForm(f => ({ ...f, autoAdsEnabled: e.target.checked }))} className="rounded border-gray-300" />
                    {t('adNetworkAutoAds' as TranslationKey)}
                  </label>
                </div>

                {/* Slot IDs - hidden for HOUSE */}
                {adNetForm.network !== 'HOUSE' && <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t('adNetworkHeaderSlot' as TranslationKey)}</label>
                    <input type="text" value={adNetForm.headerSlotId} onChange={e => setAdNetForm(f => ({ ...f, headerSlotId: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background font-mono" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t('adNetworkSidebarSlot' as TranslationKey)}</label>
                    <input type="text" value={adNetForm.sidebarSlotId} onChange={e => setAdNetForm(f => ({ ...f, sidebarSlotId: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background font-mono" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t('adNetworkInlineSlot' as TranslationKey)}</label>
                    <input type="text" value={adNetForm.inlineSlotId} onChange={e => setAdNetForm(f => ({ ...f, inlineSlotId: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background font-mono" />
                  </div>
                </div>}

                {/* Custom script snippet (non-AdSense, non-HOUSE) */}
                {adNetForm.network !== 'ADSENSE' && adNetForm.network !== 'HOUSE' && (
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t('adNetworkScriptSnippet' as TranslationKey)}</label>
                    <textarea value={adNetForm.scriptSnippet} onChange={e => setAdNetForm(f => ({ ...f, scriptSnippet: e.target.value }))} rows={4} placeholder="<script>...</script>" className="w-full border rounded-md px-3 py-2 text-sm bg-background font-mono" />
                  </div>
                )}

                {/* ads.txt extra lines */}
                <div>
                  <label className="text-sm font-medium mb-1 block">{t('adNetworkAdsTxt' as TranslationKey)}</label>
                  <textarea value={adNetForm.adsTxtContent} onChange={e => setAdNetForm(f => ({ ...f, adsTxtContent: e.target.value }))} rows={2} placeholder="google.com, pub-XXXX, DIRECT, f08c47fec0942fa0" className="w-full border rounded-md px-3 py-2 text-sm bg-background font-mono text-xs" />
                </div>

                {/* CMP Notice - only for external networks */}
                {adNetForm.network !== 'HOUSE' && (
                  <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-sm text-amber-800 flex items-start gap-2">
                    <Shield className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{t('adNetworkCmpNote' as TranslationKey)}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-3">
                  <Button onClick={saveAdNetwork} disabled={adNetLoading}>
                    {adNetLoading ? t('loading') : t('save')}
                  </Button>
                  <a href="/ads.txt" target="_blank" rel="noopener" className="text-sm text-primary hover:underline flex items-center gap-1">
                    <ExternalLink className="h-3 w-3" />{t('adNetworkViewAdsTxt' as TranslationKey)}
                  </a>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="campaigns" className="mt-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">{t('adCampaigns' as TranslationKey)}</h3>
                <Button size="sm" onClick={() => setShowCampaignForm(!showCampaignForm)}>
                  <Plus className="h-4 w-4 mr-1" />{t('adAddCampaign' as TranslationKey)}
                </Button>
              </div>

              {showCampaignForm && (
                <Card className="p-4 mb-4 space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium mb-1 block">{t('adCampaignName' as TranslationKey)}</label>
                      <input type="text" value={campaignForm.name} onChange={e => setCampaignForm(f => ({ ...f, name: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">{t('adAdvertiser' as TranslationKey)}</label>
                      <input type="text" value={campaignForm.advertiserName} onChange={e => setCampaignForm(f => ({ ...f, advertiserName: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">{t('email')}</label>
                      <input type="email" value={campaignForm.advertiserEmail} onChange={e => setCampaignForm(f => ({ ...f, advertiserEmail: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">{t('adType' as TranslationKey)}</label>
                      <select value={campaignForm.type} onChange={e => setCampaignForm(f => ({ ...f, type: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                        <option value="BANNER_HEADER">{t('bannerHeader' as TranslationKey)}</option>
                        <option value="BANNER_INLINE">{t('bannerInline' as TranslationKey)}</option>
                        <option value="SPONSORED_LISTING">{t('sponsoredLabel' as TranslationKey)}</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">{t('bannerImageUrl' as TranslationKey)}</label>
                      <input type="url" value={campaignForm.imageUrl} onChange={e => setCampaignForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="https://..." className="w-full border rounded-md px-3 py-2 text-sm bg-background" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">{t('bannerLinkUrl' as TranslationKey)}</label>
                      <input type="url" value={campaignForm.linkUrl} onChange={e => setCampaignForm(f => ({ ...f, linkUrl: e.target.value }))} placeholder="https://..." className="w-full border rounded-md px-3 py-2 text-sm bg-background" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">{t('adStartDate' as TranslationKey)}</label>
                      <input type="date" value={campaignForm.startDate} onChange={e => setCampaignForm(f => ({ ...f, startDate: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">{t('adEndDate' as TranslationKey)}</label>
                      <input type="date" value={campaignForm.endDate} onChange={e => setCampaignForm(f => ({ ...f, endDate: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">{t('adPrice' as TranslationKey)}</label>
                      <input type="number" value={campaignForm.priceEur} onChange={e => setCampaignForm(f => ({ ...f, priceEur: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">{t('adStatus' as TranslationKey)}</label>
                      <select value={campaignForm.status} onChange={e => setCampaignForm(f => ({ ...f, status: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                        <option value="PENDING">Pending</option>
                        <option value="ACTIVE">Active</option>
                        <option value="PAUSED">Paused</option>
                        <option value="EXPIRED">Expired</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={async () => {
                      if (!campaignForm.name || !campaignForm.advertiserName || !campaignForm.advertiserEmail) { toast.error(t('error')); return }
                      try {
                        const res = await fetch('/api/admin/ad-campaigns', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(campaignForm) })
                        const c = await res.json()
                        if (res.ok) { setCampaigns(prev => [c, ...prev]); setShowCampaignForm(false); setCampaignForm({ name: '', advertiserName: '', advertiserEmail: '', type: 'BANNER_HEADER', status: 'ACTIVE', imageUrl: '', linkUrl: '', startDate: '', endDate: '', package: '', priceEur: '', notes: '' }); toast.success(t('success')) }
                        else toast.error(c.error || t('error'))
                      } catch { toast.error(t('error')) }
                    }}>{t('save')}</Button>
                    <Button size="sm" variant="ghost" onClick={() => setShowCampaignForm(false)}>{t('cancel')}</Button>
                  </div>
                </Card>
              )}

              {campaigns.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">{t('noResults')}</div>
              ) : (
                <div className="space-y-2">
                  {campaigns.map((c: any) => (
                    <Card key={c.id} className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{c.name}</p>
                          <p className="text-xs text-muted-foreground">{c.advertiserName} • {c.advertiserEmail}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-[10px]">{c.type}</Badge>
                            <Badge variant={c.status === 'ACTIVE' ? 'default' : 'secondary'} className="text-[10px]">{c.status}</Badge>
                            {c.paymentStatus && (
                              <Badge variant="outline" className={`text-[10px] ${c.paymentStatus === 'paid' ? 'border-green-500 text-green-700' : c.paymentStatus === 'failed' ? 'border-red-500 text-red-700' : 'border-amber-500 text-amber-700'}`}>{c.paymentStatus}</Badge>
                            )}
                            {c.stripeSessionId && <Badge variant="outline" className="text-[10px]">Stripe</Badge>}
                            {c.startDate && <span className="text-[10px] text-muted-foreground"><SafeDate date={c.startDate} options={{ dateStyle: 'short' }} /></span>}
                            {c.endDate && <span className="text-[10px] text-muted-foreground">→ <SafeDate date={c.endDate} options={{ dateStyle: 'short' }} /></span>}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                            <span><Eye className="h-3 w-3 inline mr-1" />{c.impressions}</span>
                            <span><MousePointerClick className="h-3 w-3 inline mr-1" />{c.clicks}</span>
                            {c.priceEur > 0 && <span>{c.priceEur} €</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <select
                            value={c.status}
                            onChange={async (e) => {
                              try {
                                await fetch('/api/admin/ad-campaigns', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: c.id, status: e.target.value }) })
                                setCampaigns(prev => prev.map(x => x.id === c.id ? { ...x, status: e.target.value } : x))
                                toast.success(t('success'))
                              } catch { toast.error(t('error')) }
                            }}
                            className="text-xs border rounded px-2 py-1 bg-background"
                          >
                            <option value="PENDING">Pending</option>
                            <option value="ACTIVE">Active</option>
                            <option value="PAUSED">Paused</option>
                            <option value="EXPIRED">Expired</option>
                            <option value="REJECTED">Rejected</option>
                          </select>
                          <Button size="sm" variant="destructive" onClick={async () => {
                            if (!confirm(t('confirmDelete'))) return
                            try {
                              await fetch('/api/admin/ad-campaigns', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: c.id }) })
                              setCampaigns(prev => prev.filter(x => x.id !== c.id))
                              toast.success(t('success'))
                            } catch { toast.error(t('error')) }
                          }}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="inquiries" className="mt-4">
              <h3 className="font-semibold mb-4">{t('adInquiries' as TranslationKey)}</h3>
              {inquiries.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">{t('noResults')}</div>
              ) : (
                <div className="space-y-2">
                  {inquiries.map((inq: any) => (
                    <Card key={inq.id} className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{inq.companyName}</p>
                          <p className="text-xs text-muted-foreground">{inq.contactName} • {inq.email}{inq.phone ? ` • ${inq.phone}` : ''}</p>
                          {inq.package && <Badge variant="secondary" className="text-[10px] mt-1">{inq.package}</Badge>}
                          <p className="text-sm mt-1">{inq.message}</p>
                          <p className="text-[10px] text-muted-foreground mt-1"><SafeDate date={inq.createdAt} options={{ dateStyle: 'medium' }} /></p>
                        </div>
                        <select
                          value={inq.status}
                          onChange={async (e) => {
                            try {
                              await fetch('/api/admin/ad-inquiries', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: inq.id, status: e.target.value }) })
                              setInquiries(prev => prev.map(x => x.id === inq.id ? { ...x, status: e.target.value } : x))
                              toast.success(t('success'))
                            } catch { toast.error(t('error')) }
                          }}
                          className="text-xs border rounded px-2 py-1 bg-background"
                        >
                          <option value="NEW">{t('adNewInquiry' as TranslationKey)}</option>
                          <option value="CONTACTED">{t('adContacted' as TranslationKey)}</option>
                          <option value="CLOSED">{t('adClosed' as TranslationKey)}</option>
                        </select>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

          </Tabs>
        </FadeIn>
      </div>
      <AppFooter />
    </div>
  )
}
