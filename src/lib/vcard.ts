export type SocialLinkEntry = {
  id: string
  platformId: string
  url: string
}

export type VCardFormValues = {
  firstName: string
  lastName: string
  phoneCountryCode: string
  phoneNumber: string
  emailAddress: string
  title: string
  company: string
  socialLinks: SocialLinkEntry[]
}

// vCard 3.0 (RFC 2426): ters bölü, noktalı virgül, virgül ve satır sonu kaçışlanır
const escapeText = (text: string) =>
  text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')

export const normalizeUrl = (url: string) => {
  const trimmedUrl = url.trim()
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmedUrl)) return trimmedUrl
  // Yalnızca alan adına benzeyen değerlere https:// eklenir
  if (!/^[^\s/@]+\.[^\s/@]{2,}(\/.*)?$/.test(trimmedUrl)) return trimmedUrl
  return `https://${trimmedUrl}`
}

export const formatPhone = (countryCode: string, phoneNumber: string) => {
  const trimmedNumber = phoneNumber.trim()
  const digits = trimmedNumber.replace(/\D/g, '')
  if (!digits) return ''
  if (trimmedNumber.startsWith('+')) return `+${digits}`
  if (digits.startsWith('00')) return `+${digits.slice(2)}`
  // İtalya'da baştaki 0 numaranın parçasıdır, diğerlerinde şehir içi ön ektir
  if (countryCode === '+39') return `${countryCode}${digits}`
  return `${countryCode}${digits.replace(/^0/, '')}`
}

export const buildVCard = (values: VCardFormValues) => {
  const firstName = values.firstName.trim()
  const lastName = values.lastName.trim()
  const emailAddress = values.emailAddress.trim()
  const title = values.title.trim()
  const company = values.company.trim()
  const phone = formatPhone(values.phoneCountryCode, values.phoneNumber)
  const links = values.socialLinks.filter((entry) => entry.url.trim())

  const hasAnyValue = [firstName, lastName, emailAddress, title, company, phone].some(Boolean) || links.length > 0
  if (!hasAnyValue) return ''

  // FN ve N vCard 3.0'da zorunludur
  const fullName = [firstName, lastName].filter(Boolean).join(' ') || company || emailAddress || phone || title

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeText(lastName)};${escapeText(firstName)};;;`,
    `FN:${escapeText(fullName)}`
  ]

  if (company) lines.push(`ORG:${escapeText(company)}`)
  if (title) lines.push(`TITLE:${escapeText(title)}`)
  if (phone) lines.push(`TEL;TYPE=CELL:${phone}`)
  if (emailAddress) lines.push(`EMAIL;TYPE=INTERNET:${escapeText(emailAddress)}`)

  for (const { platformId, url } of links) {
    lines.push(`URL;TYPE=${platformId}:${normalizeUrl(url)}`)
  }

  lines.push('END:VCARD')

  return lines.join('\r\n')
}
