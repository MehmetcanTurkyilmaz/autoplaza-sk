'use client'

import { useI18n } from '@/lib/i18n'
import type { Lang } from '@/lib/i18n'

export function LanguageSwitcher() {
  const { lang, setLang } = useI18n()
  return (
    <div className="flex items-center gap-0.5 bg-white/10 rounded-full p-0.5">
      {(['sk', 'en'] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors ${
            lang === l
              ? 'bg-primary text-primary-foreground'
              : 'text-white/60 hover:text-white'
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
