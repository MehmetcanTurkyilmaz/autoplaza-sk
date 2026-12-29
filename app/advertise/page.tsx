'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FadeIn, SlideIn, Stagger, StaggerItem } from '@/components/ui/animate'
import { useI18n } from '@/lib/i18n'
import type { TranslationKey } from '@/lib/i18n'
import { toast } from 'sonner'
import { Megaphone, BarChart3, Eye, Target, CheckCircle, Send, ArrowRight, Zap, Star, Crown } from 'lucide-react'

const PACKAGES = [
  {
    id: 'STARTER',
    icon: Zap,
    priceKey: 'adPkgStarterPrice',
    nameKey: 'adPkgStarter',
    color: 'text-blue-500',
    bgColor: 'bg-blue-50',
    features: ['adPkgStarterF1', 'adPkgStarterF2', 'adPkgStarterF3'],
  },
  {
    id: 'BUSINESS',
    icon: Star,
    priceKey: 'adPkgBusinessPrice',
    nameKey: 'adPkgBusiness',
    color: 'text-primary',
    bgColor: 'bg-primary/5',
    popular: true,
    features: ['adPkgBusinessF1', 'adPkgBusinessF2', 'adPkgBusinessF3', 'adPkgBusinessF4'],
  },
  {
    id: 'PREMIUM',
    icon: Crown,
    priceKey: 'adPkgPremiumPrice',
    nameKey: 'adPkgPremium',
    color: 'text-amber-500',
    bgColor: 'bg-amber-50',
    features: ['adPkgPremiumF1', 'adPkgPremiumF2', 'adPkgPremiumF3', 'adPkgPremiumF4', 'adPkgPremiumF5'],
  },
]

export default function AdvertisePage() {
  const { t } = useI18n()
  const { data: session } = useSession() || {}
  const router = useRouter()
  const searchParams = useSearchParams()
  const [payingPkg, setPayingPkg] = useState('')
  const [selectedPkg, setSelectedPkg] = useState('')

  useEffect(() => {
    if (searchParams?.get('ad_cancelled')) {
      toast.info(t('adPaymentCancelled' as TranslationKey))
    }
  }, [searchParams, t])

  const handlePay = async (pkgId: string) => {
    if (!session?.user) {
      toast.info(t('adLoginToPay' as TranslationKey))
      router.push(`/login?callbackUrl=${encodeURIComponent('/advertise')}`)
      return
    }
    setPayingPkg(pkgId)
    try {
      const res = await fetch('/api/ad-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ package: pkgId }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.url) {
        window.location.href = data.url
        return
      }
      if (res.status === 503) toast.error(t('adPaymentUnavailable' as TranslationKey))
      else toast.error(data.error || t('error'))
    } catch {
      toast.error(t('error'))
    }
    setPayingPkg('')
  }
  const [form, setForm] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.companyName || !form.contactName || !form.email || !form.message) {
      toast.error(t('requiredField' as TranslationKey))
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/advertise-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, package: selectedPkg || null }),
      })
      if (res.ok) {
        setSubmitted(true)
        toast.success(t('adInquirySent' as TranslationKey))
      } else {
        toast.error(t('error'))
      }
    } catch {
      toast.error(t('error'))
    }
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />

      {/* Hero */}
      <section className="bg-secondary">
        <div className="max-w-[1280px] mx-auto px-6 py-16 text-center">
          <FadeIn>
            <Megaphone className="h-12 w-12 text-primary mx-auto mb-4" />
            <h1 className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">
              {t('adPageTitle' as TranslationKey)}
            </h1>
            <p className="text-white/70 text-lg max-w-2xl mx-auto">
              {t('adPageSubtitle' as TranslationKey)}
            </p>
            {session?.user && (
              <div className="mt-5">
                <Button variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20" onClick={() => router.push('/advertiser/dashboard')}>
                  {t('advMyCampaigns' as TranslationKey)} <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
          </FadeIn>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-[1280px] mx-auto px-6 -mt-6 relative z-10 mb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: Eye, labelKey: 'adStatViews', value: '50 000+' },
            { icon: Target, labelKey: 'adStatVisitors', value: '15 000+' },
            { icon: BarChart3, labelKey: 'adStatCtr', value: '2.5%' },
            { icon: Megaphone, labelKey: 'adStatListings', value: '1 000+' },
          ].map((s, i) => (
            <Card key={i} className="p-4 text-center">
              <s.icon className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{t(s.labelKey as TranslationKey)}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Packages */}
      <section className="max-w-[1280px] mx-auto px-6 mb-12">
        <FadeIn>
          <h2 className="font-display text-2xl font-bold tracking-tight text-center mb-2">
            {t('adPackagesTitle' as TranslationKey)}
          </h2>
          <p className="text-muted-foreground text-center mb-8">
            {t('adPackagesSubtitle' as TranslationKey)}
          </p>
        </FadeIn>
        <Stagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PACKAGES.map(pkg => (
            <StaggerItem key={pkg.id}>
              <Card
                className={`p-6 relative cursor-pointer transition-all ${
                  selectedPkg === pkg.id ? 'ring-2 ring-primary' : ''
                } ${pkg.popular ? 'border-primary' : ''}`}
                onClick={() => setSelectedPkg(pkg.id)}
              >
                {pkg.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground">
                    {t('adPopular' as TranslationKey)}
                  </Badge>
                )}
                <div className={`${pkg.bgColor} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                  <pkg.icon className={`h-6 w-6 ${pkg.color}`} />
                </div>
                <h3 className="font-display text-xl font-bold mb-1">
                  {t(pkg.nameKey as TranslationKey)}
                </h3>
                <p className="text-2xl font-bold text-primary mb-4">
                  {t(pkg.priceKey as TranslationKey)}
                </p>
                <ul className="space-y-2 mb-4">
                  {pkg.features.map(fk => (
                    <li key={fk} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{t(fk as TranslationKey)}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  variant={selectedPkg === pkg.id ? 'default' : 'outline'}
                  className="w-full"
                  disabled={payingPkg === pkg.id}
                  onClick={(e) => { e.stopPropagation(); handlePay(pkg.id) }}
                >
                  {payingPkg === pkg.id ? t('loading') : <>{t('adPayByCard' as TranslationKey)} <ArrowRight className="h-4 w-4 ml-1" /></>}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full mt-2"
                  onClick={(e) => { e.stopPropagation(); setSelectedPkg(pkg.id); document.getElementById('inquiry-form')?.scrollIntoView({ behavior: 'smooth' }) }}
                >
                  {t('adChoosePackage' as TranslationKey)}
                </Button>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Inquiry Form */}
      <section id="inquiry-form" className="max-w-[1280px] mx-auto px-6 mb-12">
        <Card className="max-w-2xl mx-auto p-6 md:p-8">
          <FadeIn>
            <h2 className="font-display text-xl font-bold mb-1">
              <Send className="inline h-5 w-5 text-primary mr-2" />
              {t('adInquiryTitle' as TranslationKey)}
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              {t('adInquirySubtitle' as TranslationKey)}
            </p>

            {submitted ? (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                <p className="font-semibold text-lg">{t('adInquirySent' as TranslationKey)}</p>
                <p className="text-sm text-muted-foreground mt-1">{t('adInquirySentDesc' as TranslationKey)}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {selectedPkg && (
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 text-sm">
                    {t('adSelectedPackage' as TranslationKey)}: <span className="font-semibold">{t(`adPkg${selectedPkg.charAt(0) + selectedPkg.slice(1).toLowerCase()}` as TranslationKey)}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t('adCompanyName' as TranslationKey)} *</label>
                    <input type="text" value={form.companyName} onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background" required />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t('adContactName' as TranslationKey)} *</label>
                    <input type="text" value={form.contactName} onChange={e => setForm(f => ({ ...f, contactName: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background" required />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t('email')} *</label>
                    <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background" required />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t('phone')}</label>
                    <input type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">{t('adMessage' as TranslationKey)} *</label>
                  <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} rows={4} className="w-full border rounded-md px-3 py-2 text-sm bg-background" required />
                </div>
                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? t('loading') : t('adSubmit' as TranslationKey)}
                </Button>
              </form>
            )}
          </FadeIn>
        </Card>
      </section>

      <AppFooter />
    </div>
  )
}
