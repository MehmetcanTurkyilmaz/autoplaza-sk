'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/lib/i18n'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FadeIn } from '@/components/ui/animate'
import { toast } from 'sonner'
import { CreditCard, FileSpreadsheet, TrendingUp, Package, Upload } from 'lucide-react'

export default function DealerDashboard() {
  const { t, lang } = useI18n()
  const { data: session, status } = useSession() || {}
  const router = useRouter()
  const [sub, setSub] = useState<any>(null)
  const [stats, setStats] = useState<any>(null)
  const [importing, setImporting] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (session?.user) {
      fetch('/api/dealer/info').then(r => r.json()).then(setSub).catch(() => {})
      fetch('/api/my-listings').then(r => r.json()).then(d => setStats(d)).catch(() => {})
    }
  }, [session])

  const handlePortal = async () => {
    try {
      const res = await fetch('/api/stripe/portal', { method: 'POST' })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else toast.error(data.error || t('error'))
    } catch { toast.error(t('error')) }
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/import', { method: 'POST', body: formData })
      const data = await res.json()
      if (res.ok) {
        toast.success(`${lang === 'sk' ? 'Importované' : 'Imported'}: ${data.created} ${lang === 'sk' ? 'inzerátov' : 'listings'}`)
        if (data.errors?.length) toast.error(`${data.errors.length} ${lang === 'sk' ? 'chýb' : 'errors'}`)
      } else {
        toast.error(data.error || t('error'))
      }
    } catch { toast.error(t('error')) }
    setImporting(false)
    e.target.value = ''
  }

  if (status === 'loading') return <div className="min-h-screen flex items-center justify-center">{t('loading')}</div>

  const listingCount = Array.isArray(stats) ? stats.length : 0

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="max-w-[1080px] mx-auto px-6 py-8 flex-1 w-full">
        <FadeIn>
          <h1 className="font-display text-2xl font-bold tracking-tight mb-6">
            {lang === 'sk' ? 'Panel predajcu' : 'Dealer dashboard'}
          </h1>

          {/* Subscription info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 rounded-xl p-2"><Package className="h-5 w-5 text-primary" /></div>
                <div>
                  <p className="text-sm text-muted-foreground">{lang === 'sk' ? 'Plán' : 'Plan'}</p>
                  <p className="font-bold">{sub?.plan || (lang === 'sk' ? 'Žiadny' : 'None')}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 rounded-xl p-2"><TrendingUp className="h-5 w-5 text-green-600" /></div>
                <div>
                  <p className="text-sm text-muted-foreground">{lang === 'sk' ? 'Inzeráty' : 'Listings'}</p>
                  <p className="font-bold">{listingCount} / {sub?.maxListings || '∞'}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 rounded-xl p-2"><CreditCard className="h-5 w-5 text-blue-600" /></div>
                <div>
                  <p className="text-sm text-muted-foreground">{lang === 'sk' ? 'Stav' : 'Status'}</p>
                  <p className="font-bold">{sub?.status || '-'}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {!sub?.plan && (
              <Card className="p-6">
                <h3 className="font-bold mb-2">{lang === 'sk' ? 'Začať predplatiť' : 'Start subscription'}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {lang === 'sk' ? 'Vyberte si plán a začnite inzerovať ako predajňa.' : 'Choose a plan and start advertising as a dealer.'}
                </p>
                <Button onClick={() => router.push('/pricing')} className="bg-primary text-primary-foreground">
                  {lang === 'sk' ? 'Zobraziť cenník' : 'View pricing'}
                </Button>
              </Card>
            )}

            {sub?.stripeSubscriptionId && (
              <Card className="p-6">
                <h3 className="font-bold mb-2">{lang === 'sk' ? 'Spravovať predplatné' : 'Manage subscription'}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {lang === 'sk' ? 'Zmeniť plán, aktualizovať platobnú metódu alebo zrušiť.' : 'Change plan, update payment or cancel.'}
                </p>
                <Button variant="outline" onClick={handlePortal}>
                  <CreditCard className="h-4 w-4 mr-2" />
                  {lang === 'sk' ? 'Fakturačný portál' : 'Billing portal'}
                </Button>
              </Card>
            )}

            {/* CSV Import */}
            <Card className="p-6">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5" />
                {lang === 'sk' ? 'CSV Import' : 'CSV Import'}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {lang === 'sk'
                  ? 'Hromadný import inzerátov z CSV súboru (Business/Premium).'
                  : 'Bulk import listings from a CSV file (Business/Premium).'}
              </p>
              <p className="text-xs text-muted-foreground mb-3">
                {lang === 'sk'
                  ? 'Stĺpce: title;category;make;model;price;year;city;mileage;fuel;transmission'
                  : 'Columns: title;category;make;model;price;year;city;mileage;fuel;transmission'}
              </p>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <Button variant="outline" asChild disabled={importing}>
                  <span>
                    <Upload className="h-4 w-4 mr-2" />
                    {importing ? t('loading') : (lang === 'sk' ? 'Nahrať CSV' : 'Upload CSV')}
                  </span>
                </Button>
                <input type="file" accept=".csv,.txt" className="hidden" onChange={handleImport} />
              </label>
            </Card>
          </div>

          {/* Quick links */}
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => router.push('/create-listing')}>{t('addListing')}</Button>
            <Button variant="outline" onClick={() => router.push('/my-listings')}>{t('myListings')}</Button>
            <Button variant="outline" onClick={() => router.push('/messages')}>{t('messages')}</Button>
          </div>
        </FadeIn>
      </div>
      <AppFooter />
    </div>
  )
}
