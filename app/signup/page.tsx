'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useI18n } from '@/lib/i18n'
import { AppHeader } from '@/components/app-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Car, Mail, Lock, User } from 'lucide-react'
import { toast } from 'sonner'

export default function SignupPage() {
  const { t } = useI18n()
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      })
      if (res.ok) {
        const signInRes = await signIn('credentials', { email, password, redirect: false })
        if (signInRes?.ok) {
          router.replace('/')
        }
      } else {
        const data = await res.json()
        toast.error(data?.error ?? t('error'))
      }
    } catch {
      toast.error(t('error'))
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Car className="h-12 w-12 text-primary mx-auto mb-4" />
            <h1 className="font-display text-2xl font-bold tracking-tight">{t('signup')}</h1>
          </div>
          <div className="bg-card rounded-xl border p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>{t('name')}</Label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input value={name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)} className="pl-10" />
                </div>
              </div>
              <div>
                <Label>{t('email')}</Label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input type="email" value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} className="pl-10" required />
                </div>
              </div>
              <div>
                <Label>{t('password')}</Label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input type="password" value={password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)} className="pl-10" required minLength={6} />
                </div>
              </div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={loading}>
                {loading ? t('loading') : t('signup')}
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              {t('login')}? <Link href="/login" className="text-primary font-medium hover:underline">{t('login')}</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
