'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/lib/i18n'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FadeIn, Stagger, StaggerItem } from '@/components/ui/animate'
import { Check, Star, Zap, Crown } from 'lucide-react'
import { toast } from 'sonner'

const plans = [
  {
    key: 'STARTER',
    icon: Star,
    price: 39,
    color: 'text-blue-500',
    bg: 'bg-blue-50',
    featuresSk: ['20 inzerátov súčasne', 'Základný profil predajne', 'E-mailová podpora', 'Štatistiky zobrazenia'],
    featuresEn: ['20 concurrent listings', 'Basic dealer profile', 'Email support', 'View statistics'],
    nameSk: 'Štartér',
    nameEn: 'Starter',
  },
  {
    key: 'BUSINESS',
    icon: Zap,
    price: 79,
    color: 'text-primary',
    bg: 'bg-primary/10',
    popular: true,
    featuresSk: ['100 inzerátov súčasne', 'Zvýraznený profil predajne', 'CSV hromadný import', 'Prioritná podpora', 'Rozšírené štatistiky'],
    featuresEn: ['100 concurrent listings', 'Highlighted dealer profile', 'CSV bulk import', 'Priority support', 'Advanced statistics'],
    nameSk: 'Business',
    nameEn: 'Business',
  },
  {
    key: 'PREMIUM',
    icon: Crown,
    price: 149,
    color: 'text-yellow-600',
    bg: 'bg-yellow-50',
    featuresSk: ['Neobmedzené inzeráty', 'Premium profil predajne', 'CSV + API import', '5× topovanie mesačne zadarmo', 'Vyhradený account manager', 'Logo na inzerátoch'],
    featuresEn: ['Unlimited listings', 'Premium dealer profile', 'CSV + API import', '5× free promotions/month', 'Dedicated account manager', 'Logo on listings'],
    nameSk: 'Premium',
    nameEn: 'Premium',
  },
]

export default function PricingPage() {
  const { t, lang } = useI18n()
  const { data: session } = useSession() || {}
  const router = useRouter()
  const [loading, setLoading] = useState('')

  const handleSubscribe = async (planKey: string) => {
    if (!session?.user) {
      router.push('/login')
      return
    }
    setLoading(planKey)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planKey }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        toast.error(data.error || t('error'))
      }
    } catch {
      toast.error(t('error'))
    }
    setLoading('')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="max-w-[1280px] mx-auto px-6 py-12 flex-1 w-full">
        <FadeIn>
          <div className="text-center mb-12">
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight mb-4">
              {lang === 'sk' ? 'Cenník pre predajcov' : 'Dealer pricing'}
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {lang === 'sk'
                ? 'Vyberte si plán, ktorý najlepšie vyhovuje vašej predajni. Žiadne provizíie z predaja.'
                : 'Choose the plan that best fits your dealership. No sales commissions.'}
            </p>
          </div>
        </FadeIn>

        <Stagger className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {plans.map((plan) => (
            <StaggerItem key={plan.key}>
              <Card className={`p-6 relative flex flex-col h-full ${plan.popular ? 'border-primary border-2 shadow-lg' : ''}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                    {lang === 'sk' ? 'NAJOBĽÚBENEJŠÍ' : 'MOST POPULAR'}
                  </div>
                )}
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg ${plan.bg} mb-4`}>
                  <plan.icon className={`h-6 w-6 ${plan.color}`} />
                </div>
                <h3 className="font-display text-xl font-bold">
                  {lang === 'sk' ? plan.nameSk : plan.nameEn}
                </h3>
                <div className="mt-4 mb-6">
                  <span className="text-4xl font-bold">{plan.price}€</span>
                  <span className="text-muted-foreground">/{lang === 'sk' ? 'mesiac' : 'month'}</span>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {(lang === 'sk' ? plan.featuresSk : plan.featuresEn).map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className={`w-full ${plan.popular ? 'bg-primary text-primary-foreground' : ''}`}
                  variant={plan.popular ? 'default' : 'outline'}
                  onClick={() => handleSubscribe(plan.key)}
                  disabled={!!loading}
                >
                  {loading === plan.key
                    ? t('loading')
                    : lang === 'sk' ? 'Začať teraz' : 'Start now'}
                </Button>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>

        {/* Promotion section */}
        <FadeIn>
          <div className="mt-16 text-center">
            <h2 className="font-display text-2xl font-bold tracking-tight mb-4">
              {lang === 'sk' ? 'Propagácia inzerátov' : 'Listing promotions'}
            </h2>
            <p className="text-muted-foreground mb-8">
              {lang === 'sk'
                ? 'Zvyšujte viditeľnosť svojich inzerátov.'
                : 'Increase the visibility of your listings.'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
              <Card className="p-6">
                <h3 className="font-bold text-lg mb-2">
                  {lang === 'sk' ? '🚀 Topovanie' : '🚀 Top listing'}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {lang === 'sk'
                    ? 'Váš inzerát bude zobrazený na vrchu výsledkov vyhľadávania po dobu 7 dní.'
                    : 'Your listing appears at the top of search results for 7 days.'}
                </p>
                <div className="text-2xl font-bold text-primary">5,50€ <span className="text-sm font-normal text-muted-foreground">/ 7 {lang === 'sk' ? 'dní' : 'days'}</span></div>
              </Card>
              <Card className="p-6">
                <h3 className="font-bold text-lg mb-2">
                  {lang === 'sk' ? '✨ Zvýraznenie' : '✨ Highlight'}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {lang === 'sk'
                    ? 'Váš inzerát bude vizuálne zvýraznený v zozname po dobu 7 dní.'
                    : 'Your listing is visually highlighted in the list for 7 days.'}
                </p>
                <div className="text-2xl font-bold text-primary">3,50€ <span className="text-sm font-normal text-muted-foreground">/ 7 {lang === 'sk' ? 'dní' : 'days'}</span></div>
              </Card>
            </div>
          </div>
        </FadeIn>
      </div>
      <AppFooter />
    </div>
  )
}
