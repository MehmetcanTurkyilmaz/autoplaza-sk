'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'

interface AdConfig {
  isEnabled: boolean
  network: string
  publisherId: string
  autoAdsEnabled: boolean
  scriptSnippet: string
}

export function AdNetworkScript() {
  const [config, setConfig] = useState<AdConfig | null>(null)

  useEffect(() => {
    fetch('/api/ad-network')
      .then(r => r.json())
      .then(d => setConfig(d))
      .catch(() => {})
  }, [])

  if (!config?.isEnabled) return null

  if (config.network === 'ADSENSE' && config.publisherId) {
    return (
      <Script
        async
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${config.publisherId}`}
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
    )
  }

  // For custom/other networks, inject their script snippet
  if (config.scriptSnippet) {
    return (
      <Script
        id="ad-network-custom"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: config.scriptSnippet }}
      />
    )
  }

  return null
}
