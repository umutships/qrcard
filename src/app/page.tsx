'use client'

import React, { useRef, useState } from 'react'
import QRWithLogo, { type QRWithLogoRef } from '@/components/QRWithLogo'
import { PHONE_COUNTRY_CODES, SOCIAL_PLATFORMS } from '@/lib/options'
import { buildVCard, type SocialLinkEntry, type VCardFormValues } from '@/lib/vcard'

type TextFieldName = 'firstName' | 'lastName' | 'emailAddress' | 'title' | 'company'

type TextField = {
  name: TextFieldName
  label: string
  type: 'text' | 'email'
  autoComplete: string
  placeholder: string
}

const initialFormValues: VCardFormValues = {
  firstName: '',
  lastName: '',
  phoneCountryCode: '+90',
  phoneNumber: '',
  emailAddress: '',
  title: '',
  company: '',
  socialLinks: []
}

const INPUT_CLASS =
  'h-10 w-full min-w-0 rounded-md border border-slate-700 bg-slate-900 px-3 text-sm text-slate-50 outline-none ring-primary-500/60 placeholder:text-slate-500 focus:ring-2'

const SECONDARY_BUTTON_CLASS =
  'cursor-pointer rounded-md border border-slate-600 px-3 py-2 text-xs font-medium text-slate-200 outline-none ring-primary-400/60 transition hover:bg-slate-800 focus-within:ring-2 focus:ring-2'

const POPULAR_PLATFORM_IDS = ['website', 'linkedin', 'github', 'instagram', 'x', 'whatsapp', 'youtube']

const TEXT_FIELDS: TextField[] = [
  { name: 'firstName', label: 'Ad', type: 'text', autoComplete: 'given-name', placeholder: 'Umut' },
  { name: 'lastName', label: 'Soyad', type: 'text', autoComplete: 'family-name', placeholder: 'Yılmaz' },
  { name: 'emailAddress', label: 'E-posta', type: 'email', autoComplete: 'email', placeholder: 'umut@example.com' },
  { name: 'title', label: 'Unvan', type: 'text', autoComplete: 'organization-title', placeholder: 'Frontend Developer' },
  { name: 'company', label: 'Şirket', type: 'text', autoComplete: 'organization', placeholder: 'Örn. QRCARD' }
]

const HomePage = () => {
  const [formValues, setFormValues] = useState<VCardFormValues>(initialFormValues)
  const [hasQrError, setHasQrError] = useState(false)
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>('/qrcard-logo.png')
  const qrWithLogoRef = useRef<QRWithLogoRef>(null)

  const handleInputChange = (fieldName: keyof Omit<VCardFormValues, 'socialLinks'>, fieldValue: string) => {
    setFormValues((prev) => ({ ...prev, [fieldName]: fieldValue }))
  }

  const handleAddSocialLink = (platformId: string) => {
    const newEntry: SocialLinkEntry = {
      id: `${platformId}-${Date.now()}`,
      platformId,
      url: ''
    }
    setFormValues((prev) => ({
      ...prev,
      socialLinks: [...prev.socialLinks, newEntry]
    }))
  }

  const handleRemoveSocialLink = (entryId: string) => {
    setFormValues((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((e) => e.id !== entryId)
    }))
  }

  const handleSocialLinkUrlChange = (entryId: string, url: string) => {
    setFormValues((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.map((e) =>
        e.id === entryId ? { ...e, url } : e
      )
    }))
  }

  const vCard = buildVCard(formValues)
  const hasVCard = vCard.length > 0
  const canDownloadQr = hasVCard && !hasQrError

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Aynı dosya tekrar seçildiğinde de onChange çalışsın
    event.target.value = ''
    if (!file || !file.type.startsWith('image/')) return

    const reader = new FileReader()
    reader.onload = () => setLogoDataUrl(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleRemoveLogo = () => setLogoDataUrl(null)

  const handleDownloadQR = () => qrWithLogoRef.current?.downloadAsPng('qrcard-qr.png')

  const handleDownloadVCard = () => {
    if (!vCard) return

    const url = URL.createObjectURL(new Blob([vCard], { type: 'text/vcard;charset=utf-8' }))
    const anchorElement = document.createElement('a')
    anchorElement.href = url
    anchorElement.download = 'contact.vcf'
    anchorElement.click()
    URL.revokeObjectURL(url)
  }

  const renderTextField = ({ name, label, type, autoComplete, placeholder }: TextField) => (
    <div key={name} className="flex min-w-0 flex-col gap-1">
      <label htmlFor={name} className="text-xs font-medium text-slate-300">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        className={INPUT_CLASS}
        placeholder={placeholder}
        value={formValues[name]}
        onChange={(event) => handleInputChange(name, event.target.value)}
      />
    </div>
  )

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-8">
      <div className="w-full max-w-5xl rounded-2xl border border-slate-800 bg-slate-900/60 p-4 shadow-xl shadow-slate-900/60 sm:p-6">
        <header className="mb-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-50 md:text-2xl">
              QR VCF Oluşturucu
            </h1>
            <p className="text-sm text-slate-400 md:text-base">
              Kişisel ve sosyal medya bilgilerinle saniyeler içinde dijital kartvizit (vCard) oluştur
            </p>
          </div>

          <span className="mt-2 inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-primary-500/40 bg-primary-500/10 px-3 py-1 text-xs font-medium text-primary-300 md:mt-0">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Üyelik yok, veriler tarayıcıda işlenir
          </span>
        </header>

        <section className="grid gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="min-w-0 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
              Bilgilerini Gir
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              Hiçbir alan zorunlu değildir. Boş bıraktığın alanlar vCard içinde hiç yer almayacak.
            </p>

            <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
              <div className="grid gap-4 sm:grid-cols-2">
                {TEXT_FIELDS.slice(0, 2).map(renderTextField)}
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="phoneNumber" className="text-xs font-medium text-slate-300">
                  Telefon
                </label>
                <div className="flex gap-2">
                  <select
                    id="phoneCountryCode"
                    name="phoneCountryCode"
                    aria-label="Ülke alan kodu seç"
                    className={`${INPUT_CLASS} !w-32 shrink-0 sm:!w-52`}
                    value={formValues.phoneCountryCode}
                    onChange={(event) => handleInputChange('phoneCountryCode', event.target.value)}
                  >
                    {PHONE_COUNTRY_CODES.map(({ code, label }) => (
                      <option key={`${code}-${label}`} value={code}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    className={INPUT_CLASS}
                    placeholder="555 123 45 67"
                    value={formValues.phoneNumber}
                    onChange={(event) => handleInputChange('phoneNumber', event.target.value)}
                  />
                </div>
              </div>

              {renderTextField(TEXT_FIELDS[2])}

              <div className="grid gap-4 sm:grid-cols-2">
                {TEXT_FIELDS.slice(3).map(renderTextField)}
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-xs font-medium text-slate-300">Sosyal Medya & Bağlantılar</p>
                <div className="flex flex-wrap gap-2">
                  {SOCIAL_PLATFORMS.filter(({ id }) => POPULAR_PLATFORM_IDS.includes(id)).map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      className="cursor-pointer rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 outline-none ring-primary-500/60 transition hover:border-primary-500 focus:ring-2"
                      onClick={() => handleAddSocialLink(id)}
                    >
                      + {label}
                    </button>
                  ))}
                  <select
                    aria-label="Diğer platformlardan ekle"
                    className="cursor-pointer rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 outline-none ring-primary-500/60 focus:ring-2"
                    value=""
                    onChange={(event) => handleAddSocialLink(event.target.value)}
                  >
                    <option value="" disabled>
                      Diğer…
                    </option>
                    {SOCIAL_PLATFORMS.filter(({ id }) => !POPULAR_PLATFORM_IDS.includes(id)).map(({ id, label }) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-2 empty:hidden">
                  {formValues.socialLinks.map((entry) => {
                    const platform = SOCIAL_PLATFORMS.find((p) => p.id === entry.platformId)
                    return (
                      <div
                        key={entry.id}
                        className="flex items-center gap-2 rounded-md border border-slate-700 bg-slate-900/60 p-2"
                      >
                        <span className="w-20 shrink-0 truncate sm:w-28 text-xs font-medium text-slate-400">
                          {platform?.label ?? entry.platformId}
                        </span>
                        <input
                          type="text"
                          inputMode="url"
                          aria-label={`${platform?.label ?? entry.platformId} bağlantısı`}
                          className="min-w-0 flex-1 rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-sm text-slate-50 outline-none ring-primary-500/40 placeholder:text-slate-500 focus:ring-2"
                          placeholder="https://..."
                          value={entry.url}
                          onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                            handleSocialLinkUrlChange(entry.id, event.target.value)
                          }
                        />
                        <button
                          type="button"
                          aria-label="Bu linki kaldır"
                          tabIndex={0}
                          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded text-slate-400 transition hover:bg-slate-700 hover:text-red-400"
                          onClick={() => handleRemoveSocialLink(entry.id)}
                        >
                          ×
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>

            </form>
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 md:sticky md:top-4 md:self-start">
            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
                QR & Önizleme
              </h2>
              <p className="text-xs text-slate-500">
                QR kod sen yazdıkça güncellenir. Telefonla okutulduğunda kişi bilgileri rehbere kaydedilebilir.
              </p>
            </div>

            <div className="mx-auto flex aspect-square w-full max-w-72 items-center justify-center">
              {hasVCard ? (
                <div className={`w-full rounded-xl bg-white p-3 shadow-lg ${hasQrError ? 'hidden' : ''}`}>
                  <QRWithLogo
                    ref={qrWithLogoRef}
                    value={vCard}
                    logoSrc={logoDataUrl}
                    onErrorChange={setHasQrError}
                    className="block h-auto w-full"
                  />
                </div>
              ) : (
                <p className="flex h-full w-full items-center justify-center rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-500">
                  Bir alanı doldurduğunda QR kodun burada görünecek.
                </p>
              )}
              {hasVCard && hasQrError && (
                <p role="alert" className="text-center text-sm text-red-400">
                  Bilgiler tek bir QR koda sığmıyor. Birkaç bağlantıyı kaldırmayı dene.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className="cursor-pointer rounded-md bg-primary-500 px-3 py-2 text-sm font-medium text-white outline-none ring-primary-300 transition hover:bg-primary-600 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-40"
                onClick={handleDownloadQR}
                disabled={!canDownloadQr}
              >
                QR indir (PNG)
              </button>
              <button
                type="button"
                className="cursor-pointer rounded-md border border-slate-600 px-3 py-2 text-sm font-medium text-slate-100 outline-none ring-primary-400/60 transition hover:bg-slate-800 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-40"
                onClick={handleDownloadVCard}
                disabled={!hasVCard}
              >
                .vcf indir
              </button>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              <label className={SECONDARY_BUTTON_CLASS}>
                {logoDataUrl ? 'Logo değiştir' : 'Logo ekle'}
                <input type="file" accept="image/*" className="sr-only" onChange={handleLogoUpload} />
              </label>
              {logoDataUrl && (
                <button type="button" className={SECONDARY_BUTTON_CLASS} onClick={handleRemoveLogo}>
                  Logoyu kaldır
                </button>
              )}
            </div>

            <details className="rounded-lg border border-slate-700 bg-slate-950/60 p-3">
              <summary className="cursor-pointer text-xs font-medium text-slate-400">vCard Önizleme</summary>
              <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-all font-mono text-[11px] leading-relaxed text-slate-300">
                {vCard || 'vCard metni burada görünecek.'}
              </pre>
            </details>
          </div>
        </section>
      </div>
    </main>
  )
}

export default HomePage

