'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useI18n } from '@/lib/i18n'
import { AppHeader } from '@/components/app-header'
import { AppFooter } from '@/components/app-footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { toast } from 'sonner'
import { Upload, X, Star, Loader2 } from 'lucide-react'
import Image from 'next/image'
import type { TranslationKey } from '@/lib/i18n'

const FUEL_TYPES = ['PETROL', 'DIESEL', 'LPG', 'CNG', 'HYBRID', 'ELECTRIC', 'OTHER']
const TRANS_TYPES = ['MANUAL', 'AUTOMATIC', 'SEMI_AUTOMATIC']
const BODY_TYPES = ['Sedan', 'Kombi', 'Hatchback', 'SUV', 'Kupé', 'Kabriolet', 'MPV', 'Pick-up', 'Van', 'Ostatné']

export default function CreateListingPage() {
  const { t, lang } = useI18n()
  const router = useRouter()
  const { data: session, status } = useSession()
  const [categories, setCategories] = useState<any[]>([])
  const [makes, setMakes] = useState<any[]>([])
  const [models, setModels] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [uploadedImages, setUploadedImages] = useState<{ cloudStoragePath: string; isPublic: boolean; preview: string }[]>([])
  const [coverIndex, setCoverIndex] = useState(0)
  const [uploading, setUploading] = useState(false)

  const [form, setForm] = useState({
    title: '', description: '', price: '', year: '', mileage: '',
    fuelType: 'PETROL', transmission: 'MANUAL', engineSize: '', power: '',
    bodyType: '', color: '', doors: '', seats: '', damaged: false,
    firstRegCountry: '', stkValidUntil: '',
    categoryId: '', makeId: '', modelId: '', cityId: '',
  })

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    Promise.all([
      fetch('/api/categories').then(r => r.json()),
      fetch('/api/cities').then(r => r.json()),
    ]).then(([cats, cts]) => {
      setCategories(cats ?? [])
      setCities(cts ?? [])
    }).catch(() => {})
  }, [])

  // When category changes, fetch makes for that category
  useEffect(() => {
    if (form.categoryId) {
      fetch(`/api/makes?categoryId=${form.categoryId}`).then(r => r.json()).then(d => setMakes(d ?? [])).catch(() => setMakes([]))
    } else {
      fetch('/api/makes').then(r => r.json()).then(d => setMakes(d ?? [])).catch(() => setMakes([]))
    }
  }, [form.categoryId])

  // When make changes, fetch models for that make
  useEffect(() => {
    if (form.makeId) {
      fetch(`/api/models?makeId=${form.makeId}`).then(r => r.json()).then(d => setModels(d ?? [])).catch(() => setModels([]))
    } else {
      setModels([])
    }
  }, [form.makeId])

  const handleChange = (key: string, value: any) => {
    if (key === 'categoryId') {
      setForm(prev => ({ ...prev, categoryId: value, makeId: '', modelId: '' }))
    } else if (key === 'makeId') {
      setForm(prev => ({ ...prev, makeId: value, modelId: '' }))
    } else {
      setForm(prev => ({ ...prev, [key]: value }))
    }
  }

  const handleFiles = async (files: FileList | null) => {
    if (!files) return
    if (uploadedImages.length + files.length > 15) {
      toast.error(t('maxPhotos'))
      return
    }
    setUploading(true)
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      if (!file) continue
      try {
        const presRes = await fetch('/api/upload/presigned', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName: file.name, contentType: file.type, isPublic: true }),
        })
        const { uploadUrl, cloud_storage_path } = await presRes.json()
        await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file })
        const preview = URL.createObjectURL(file)
        setUploadedImages(prev => [...prev, { cloudStoragePath: cloud_storage_path, isPublic: true, preview }])
      } catch {
        toast.error(t('error'))
      }
    }
    setUploading(false)
  }

  const removeImage = (idx: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== idx))
    if (coverIndex === idx) setCoverIndex(0)
    else if (coverIndex > idx) setCoverIndex(prev => prev - 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (uploadedImages.length === 0) {
      toast.error(t('minPhotos'))
      return
    }
    if (!form.title || !form.price || !form.year || !form.categoryId || !form.makeId || !form.modelId || !form.cityId) {
      toast.error(t('requiredField'))
      return
    }
    setSubmitting(true)
    try {
      const images = uploadedImages.map((img, idx) => ({
        cloudStoragePath: img.cloudStoragePath,
        isPublic: img.isPublic,
        isCover: idx === coverIndex,
      }))
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, images }),
      })
      if (res.ok) {
        const data = await res.json()
        toast.success(t('success'))
        router.push(`/listings/${data?.id}`)
      } else {
        toast.error(t('error'))
      }
    } catch {
      toast.error(t('error'))
    }
    setSubmitting(false)
  }

  if (status === 'loading') return <div className="min-h-screen flex items-center justify-center">{t('loading')}</div>
  if (!session?.user) return null

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="max-w-[800px] mx-auto px-6 py-6 flex-1 w-full">
        <h1 className="font-display text-2xl font-bold tracking-tight mb-6">{t('createListing')}</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="p-4 space-y-4">
            <div>
              <Label>{t('title')} *</Label>
              <Input placeholder={t('titlePlaceholder')} value={form.title} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('title', e.target.value)} required className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t('category')} *</Label>
                <select className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.categoryId} onChange={e => handleChange('categoryId', e.target.value)} required>
                  <option value="">{t('selectCategory')}</option>
                  {(categories ?? []).map((c: any) => <option key={c?.id} value={c?.id}>{lang === 'sk' ? c?.nameSk : c?.nameEn}</option>)}
                </select>
              </div>
              <div>
                <Label>{t('make')} *</Label>
                <select className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.makeId} onChange={e => handleChange('makeId', e.target.value)} required>
                  <option value="">{t('selectMake')}</option>
                  {(makes ?? []).map((m: any) => <option key={m?.id} value={m?.id}>{m?.name}</option>)}
                </select>
              </div>
              <div>
                <Label>{t('model')} *</Label>
                <select className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.modelId} onChange={e => handleChange('modelId', e.target.value)} required disabled={!form.makeId}>
                  <option value="">{t('selectModel')}</option>
                  {(models ?? []).map((m: any) => <option key={m?.id} value={m?.id}>{m?.name}</option>)}
                </select>
              </div>
              <div>
                <Label>{t('city')} *</Label>
                <select className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.cityId} onChange={e => handleChange('cityId', e.target.value)} required>
                  <option value="">{t('selectCity')}</option>
                  {(cities ?? []).map((c: any) => <option key={c?.id} value={c?.id}>{c?.name}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>{t('priceEur')} *</Label>
                <Input type="number" value={form.price} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('price', e.target.value)} required className="mt-1" />
              </div>
              <div>
                <Label>{t('year')} *</Label>
                <Input type="number" value={form.year} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('year', e.target.value)} required className="mt-1" min={1900} max={2027} />
              </div>
              <div>
                <Label>{t('mileage')} (km)</Label>
                <Input type="number" value={form.mileage} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('mileage', e.target.value)} className="mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t('fuel')}</Label>
                <select className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.fuelType} onChange={e => handleChange('fuelType', e.target.value)}>
                  {FUEL_TYPES.map(f => <option key={f} value={f}>{t(f as TranslationKey)}</option>)}
                </select>
              </div>
              <div>
                <Label>{t('transmission')}</Label>
                <select className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.transmission} onChange={e => handleChange('transmission', e.target.value)}>
                  {TRANS_TYPES.map(tr => <option key={tr} value={tr}>{t(tr as TranslationKey)}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>{t('engineSize')} (ccm)</Label>
                <Input type="number" value={form.engineSize} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('engineSize', e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label>{t('power')} (kW)</Label>
                <Input type="number" value={form.power} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('power', e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label>{t('bodyType')}</Label>
                <select className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.bodyType} onChange={e => handleChange('bodyType', e.target.value)}>
                  <option value="">-</option>
                  {BODY_TYPES.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>{t('color')}</Label>
                <Input value={form.color} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('color', e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label>{t('doors')}</Label>
                <Input type="number" value={form.doors} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('doors', e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label>{t('seats')}</Label>
                <Input type="number" value={form.seats} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleChange('seats', e.target.value)} className="mt-1" />
              </div>
            </div>
            <div>
              <Label>{t('description')}</Label>
              <textarea className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[100px]" value={form.description} onChange={e => handleChange('description', e.target.value)} />
            </div>
          </Card>

          {/* Photos */}
          <Card className="p-4">
            <Label className="mb-2 block">{t('photos')} *</Label>
            <div
              className="border-2 border-dashed border-input rounded-xl p-8 text-center cursor-pointer hover:border-primary transition-colors"
              onDragOver={e => { e.preventDefault(); e.stopPropagation() }}
              onDrop={e => { e.preventDefault(); e.stopPropagation(); handleFiles(e.dataTransfer.files) }}
              onClick={() => document.getElementById('file-input')?.click()}
            >
              <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">{t('dragDrop')}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('minPhotos')} • {t('maxPhotos')}</p>
              <input id="file-input" type="file" accept="image/*" multiple className="hidden" onChange={e => handleFiles(e.target.files)} />
            </div>
            {uploading && <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t('loading')}</div>}
            {uploadedImages.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mt-4">
                {uploadedImages.map((img, idx) => (
                  <div key={idx} className="relative group">
                    <div className="relative aspect-[4/3] rounded overflow-hidden">
                      <Image src={img.preview} alt="" fill className="object-cover" sizes="200px" />
                    </div>
                    <button type="button" className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeImage(idx)}>
                      <X className="h-3 w-3" />
                    </button>
                    <button type="button" className={`absolute bottom-1 left-1 rounded-full p-1 ${idx === coverIndex ? 'bg-primary text-primary-foreground' : 'bg-black/60 text-white/60'}`} onClick={() => setCoverIndex(idx)} title={t('setCover')}>
                      <Star className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Button type="submit" className="w-full bg-primary text-primary-foreground text-lg py-6" disabled={submitting}>
            {submitting ? t('loading') : t('publish')}
          </Button>
        </form>
      </div>
      <AppFooter />
    </div>
  )
}
