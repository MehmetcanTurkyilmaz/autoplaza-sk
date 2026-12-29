import Stripe from 'stripe'

const key = process.env.STRIPE_SECRET_KEY
export const stripe = key && key !== 'sk_test_placeholder'
  ? new Stripe(key, { apiVersion: '2024-12-18.acacia' as any })
  : null

export const PLANS = {
  STARTER: {
    name: 'Starter',
    nameSk: 'Štartér',
    price: 39,
    maxListings: 20,
    features: ['20 inzerátov', 'Základný profil predajne', 'E-mailová podpora'],
    featuresEn: ['20 listings', 'Basic dealer profile', 'Email support'],
  },
  BUSINESS: {
    name: 'Business',
    nameSk: 'Business',
    price: 79,
    maxListings: 100,
    features: ['100 inzerátov', 'Zvýraznený profil predajne', 'CSV import', 'Prioritná podpora'],
    featuresEn: ['100 listings', 'Highlighted dealer profile', 'CSV import', 'Priority support'],
  },
  PREMIUM: {
    name: 'Premium',
    nameSk: 'Premium',
    price: 149,
    maxListings: 9999,
    features: ['Neobmedzené inzeráty', 'Premium profil predajne', 'CSV import', 'API prístup', '5 topovaní mesačne zadarmo', 'Vyhradený account manager'],
    featuresEn: ['Unlimited listings', 'Premium dealer profile', 'CSV import', 'API access', '5 free promotions/month', 'Dedicated account manager'],
  },
} as const

// Advertising packages (one-time 30-day campaigns paid via Stripe Checkout)
export const AD_PACKAGES = {
  STARTER: { name: 'Starter', nameSk: 'Starter', price: 49, days: 30, type: 'BANNER_INLINE' as const },
  BUSINESS: { name: 'Business', nameSk: 'Business', price: 99, days: 30, type: 'BANNER_HEADER' as const },
  PREMIUM: { name: 'Premium', nameSk: 'Premium', price: 199, days: 30, type: 'BANNER_HEADER' as const },
} as const

export const PROMOTION_PRICES = {
  top: { price: 5.50, days: 7, nameSk: 'Topovanie', nameEn: 'Top listing' },
  highlight: { price: 3.50, days: 7, nameSk: 'Zvýraznenie', nameEn: 'Highlight' },
} as const
