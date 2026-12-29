'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { useI18n } from '@/lib/i18n'
import { Car, Heart, MessageSquare, Plus, User, LogOut, Menu, X, Shield, LayoutGrid, Store, Megaphone, ClipboardList } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { LanguageSwitcher } from './language-switcher'

export function AppHeader() {
  const { data: session } = useSession()
  const { t } = useI18n()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const isAdmin = (session?.user as any)?.role === 'ADMIN'

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + '/')

  const navLink = (href: string, label: string, Icon: any) => (
    <Link key={href} href={href} className={`relative flex items-center gap-1.5 h-12 px-3 text-sm font-medium transition-colors ${
      isActive(href)
        ? 'text-white'
        : 'text-white/70 hover:text-white hover:bg-navy-soft'
    }`}>
      <Icon className={`h-4 w-4 ${isActive(href) ? 'text-primary' : ''}`} />
      {label}
      {isActive(href) && <span className="absolute bottom-0 left-3 right-3 h-[3px] bg-primary rounded-t" />}
    </Link>
  )

  return (
    <header className="sticky top-0 z-50">
      {/* Tier 1 — Logo & account */}
      <div className="bg-secondary">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Car className="h-7 w-7 text-primary" />
            <span className="font-display text-xl font-extrabold text-white tracking-tight" style={{ fontStretch: '112%' }}>AutoPlaza<span className="text-primary">.sk</span></span>
          </Link>

          <div className="hidden md:flex items-center gap-2">
            <LanguageSwitcher />
            {isAdmin && (
              <Link href="/admin">
                <Button variant="ghost" size="sm" className="text-primary hover:bg-navy-soft"><Shield className="h-4 w-4 mr-1" />{t('admin')}</Button>
              </Link>
            )}
            {session?.user ? (
              <>
                <Link href="/profile">
                  <Button variant="ghost" size="sm" className="text-white/80 hover:text-white hover:bg-navy-soft"><User className="h-4 w-4 mr-1" />{session.user.name ?? t('profile')}</Button>
                </Link>
                <Button variant="ghost" size="sm" className="text-white/60 hover:text-white hover:bg-navy-soft" onClick={() => signOut({ redirectTo: '/' })}><LogOut className="h-4 w-4" /></Button>
                <Link href="/create-listing">
                  <Button size="sm" className="bg-transparent border border-primary text-white hover:bg-primary/10 ml-1"><Plus className="h-4 w-4 mr-1" />{t('addListing')}</Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/login"><Button variant="ghost" size="sm" className="text-white/80 hover:text-white hover:bg-navy-soft">{t('login')}</Button></Link>
                <Link href="/signup"><Button size="sm" className="bg-transparent border border-primary text-white hover:bg-primary/10">{t('signup')}</Button></Link>
              </>
            )}
          </div>

          {/* Mobile */}
          <div className="md:hidden flex items-center gap-2">
            <LanguageSwitcher />
            <button onClick={() => setMobileOpen(!mobileOpen)} className="text-white p-2 min-w-[44px] min-h-[44px] flex items-center justify-center">
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Tier 2 — Navigation (desktop) */}
      <div className="bg-navy-deep hidden md:block">
        <nav className="max-w-[1280px] mx-auto px-6 flex items-center">
          {navLink('/listings', t('listings'), LayoutGrid)}
          {navLink('/pricing', t('forDealers' as any), Store)}
          {navLink('/advertise', t('advertise' as any), Megaphone)}
          {session?.user && (
            <>
              {navLink('/my-listings', t('myListings'), ClipboardList)}
              {navLink('/favorites', t('favorites'), Heart)}
              {navLink('/messages', t('messages'), MessageSquare)}
            </>
          )}
        </nav>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-secondary border-t border-navy-line px-4 py-3 space-y-1">
          {[
            { href: '/listings', label: t('listings'), Icon: LayoutGrid },
            { href: '/pricing', label: t('forDealers' as any), Icon: Store },
            { href: '/advertise', label: t('advertise' as any), Icon: Megaphone },
          ].map(({ href, label, Icon }) => (
            <Link key={href} href={href} onClick={() => setMobileOpen(false)}>
              <div className={`flex items-center gap-3 h-[52px] px-3 rounded-lg text-sm font-medium ${isActive(href) ? 'text-white bg-navy-soft' : 'text-white/75 hover:bg-navy-soft'}`}>
                <Icon className={`h-4 w-4 ${isActive(href) ? 'text-primary' : ''}`} />{label}
              </div>
            </Link>
          ))}
          {session?.user ? (
            <>
              {[
                { href: '/create-listing', label: t('addListing'), Icon: Plus },
                { href: '/my-listings', label: t('myListings'), Icon: ClipboardList },
                { href: '/favorites', label: t('favorites'), Icon: Heart },
                { href: '/messages', label: t('messages'), Icon: MessageSquare },
                { href: '/profile', label: t('profile'), Icon: User },
              ].map(({ href, label, Icon }) => (
                <Link key={href} href={href} onClick={() => setMobileOpen(false)}>
                  <div className={`flex items-center gap-3 h-[52px] px-3 rounded-lg text-sm font-medium ${isActive(href) ? 'text-white bg-navy-soft' : 'text-white/75 hover:bg-navy-soft'}`}>
                    <Icon className={`h-4 w-4 ${isActive(href) ? 'text-primary' : ''}`} />{label}
                  </div>
                </Link>
              ))}
              {isAdmin && (
                <Link href="/admin" onClick={() => setMobileOpen(false)}>
                  <div className="flex items-center gap-3 h-[52px] px-3 rounded-lg text-sm font-medium text-primary hover:bg-navy-soft">
                    <Shield className="h-4 w-4" />{t('admin')}
                  </div>
                </Link>
              )}
              <button className="flex items-center gap-3 h-[52px] px-3 rounded-lg text-sm font-medium text-white/60 hover:bg-navy-soft w-full" onClick={() => { signOut({ redirectTo: '/' }); setMobileOpen(false) }}>
                <LogOut className="h-4 w-4" />{t('logout')}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setMobileOpen(false)}>
                <div className="flex items-center gap-3 h-[52px] px-3 rounded-lg text-sm font-medium text-white/80 hover:bg-navy-soft">{t('login')}</div>
              </Link>
              <Link href="/signup" onClick={() => setMobileOpen(false)}>
                <Button className="w-full mt-2 bg-transparent border border-primary text-white hover:bg-primary/10">{t('signup')}</Button>
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  )
}
