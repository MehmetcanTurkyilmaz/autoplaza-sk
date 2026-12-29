import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AutoPlaza.sk – Trh s vozidlami',
    short_name: 'AutoPlaza',
    description: 'Najväčší online trh s vozidlami na Slovensku',
    start_url: '/',
    display: 'standalone',
    background_color: '#0F1B2D',
    theme_color: '#F97316',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  }
}
