'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/lib/i18n'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { ListingCard } from '@/components/listing-card'
import { FadeIn, Stagger, StaggerItem } from '@/components/ui/animate'
import { Heart } from 'lucide-react'

export default function FavoritesPage() {
  const { t } = useI18n()
  const { data: session, status } = useSession()
  const router = useRouter()
  const [favorites, setFavorites] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (session?.user) {
      fetch('/api/favorites').then(r => r.json()).then(d => setFavorites(d ?? [])).catch(() => setFavorites([])).finally(() => setLoading(false))
    }
  }, [session])

  if (status === 'loading' || loading) return <div className="min-h-screen flex items-center justify-center">{t('loading')}</div>

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="max-w-[1280px] mx-auto px-6 py-6 flex-1 w-full">
        <FadeIn>
          <div className="flex items-center gap-2 mb-6">
            <Heart className="h-6 w-6 text-primary" />
            <h1 className="font-display text-2xl font-bold tracking-tight">{t('favorites')}</h1>
          </div>
        </FadeIn>
        {(favorites ?? []).length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">{t('noFavorites')}</div>
        ) : (
          <Stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(favorites ?? []).map((fav: any) => (
              <StaggerItem key={fav?.id}>
                <ListingCard listing={fav?.listing} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
      <AppFooter />
    </div>
  )
}
