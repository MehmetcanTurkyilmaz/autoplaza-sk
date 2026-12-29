import { DM_Sans, Archivo, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { AdNetworkScript } from '@/components/ad-network-script'

export const dynamic = 'force-dynamic'

const dmSans = DM_Sans({ subsets: ['latin', 'latin-ext'], variable: '--font-sans', weight: ['400', '500', '600', '700'] })
const archivo = Archivo({ subsets: ['latin', 'latin-ext'], variable: '--font-display', axes: ['wdth'] })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata = {
  title: 'AutoPlaza.sk – Trh s vozidlami',
  description: 'Najväčší online trh s vozidlami na Slovensku. Predávajte a kupujte autá, motocykle a úžitkové vozidlá.',
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/icon-192.png',
  },
  openGraph: {
    title: 'AutoPlaza.sk – Trh s vozidlami',
    description: 'Najväčší online trh s vozidlami na Slovensku.',
    images: ['/og-image.png'],
  },
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'AutoPlaza',
  },
}

export const viewport = {
  themeColor: '#F97316',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="sk" suppressHydrationWarning>
      <head>
        <script src="https://apps.abacus.ai/chatllm/appllm-lib.js" async></script>
      </head>
      <body className={`${dmSans.variable} ${archivo.variable} ${jetbrainsMono.variable} font-sans`} suppressHydrationWarning>
        <Providers>
          <AdNetworkScript />
          {children}
        </Providers>
      </body>
    </html>
  )
}
