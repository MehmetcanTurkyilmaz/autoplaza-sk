'use client'

import { useI18n } from '@/lib/i18n'
import type { TranslationKey } from '@/lib/i18n'

export function SponsoredBadge() {
  const { t } = useI18n()
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-primary bg-primary/10 px-1.5 py-0.5 rounded">
      {t('sponsoredLabel' as TranslationKey)}
    </span>
  )
}
