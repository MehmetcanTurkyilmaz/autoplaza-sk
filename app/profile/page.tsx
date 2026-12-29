'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/lib/i18n'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { FadeIn } from '@/components/ui/animate'
import { toast } from 'sonner'
import { User, Save } from 'lucide-react'

export default function ProfilePage() {
  const { t } = useI18n()
  const { data: session, status } = useSession()
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const [cities, setCities] = useState<any[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [cityId, setCityId] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (session?.user) {
      Promise.all([
        fetch('/api/profile').then(r => r.json()),
        fetch('/api/cities').then(r => r.json()),
      ]).then(([p, c]) => {
        setProfile(p)
        setName(p?.name ?? '')
        setPhone(p?.phone ?? '')
        setCityId(p?.cityId ?? '')
        setCities(c ?? [])
      }).catch(() => {})
    }
  }, [session])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, cityId }),
      })
      if (res.ok) toast.success(t('success'))
      else toast.error(t('error'))
    } catch { toast.error(t('error')) }
    setSaving(false)
  }

  if (status === 'loading') return <div className="min-h-screen flex items-center justify-center">{t('loading')}</div>

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="max-w-[600px] mx-auto px-6 py-6 flex-1 w-full">
        <FadeIn>
          <h1 className="font-display text-2xl font-bold tracking-tight mb-6">
            <User className="inline h-6 w-6 text-primary mr-2" />{t('editProfile')}
          </h1>
          <Card className="p-6 space-y-4">
            <div>
              <Label>{t('email')}</Label>
              <Input value={profile?.email ?? ''} disabled className="mt-1 bg-muted" />
            </div>
            <div>
              <Label>{t('name')}</Label>
              <Input value={name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>{t('phone')}</Label>
              <Input value={phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)} className="mt-1" placeholder="+421..." />
            </div>
            <div>
              <Label>{t('city')}</Label>
              <select className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm" value={cityId} onChange={e => setCityId(e.target.value)}>
                <option value="">-</option>
                {(cities ?? []).map((c: any) => <option key={c?.id} value={c?.id}>{c?.name}</option>)}
              </select>
            </div>
            <Button onClick={handleSave} disabled={saving} className="bg-primary text-primary-foreground">
              <Save className="h-4 w-4 mr-1" />{saving ? t('loading') : t('save')}
            </Button>
          </Card>
        </FadeIn>
      </div>
      <AppFooter />
    </div>
  )
}
