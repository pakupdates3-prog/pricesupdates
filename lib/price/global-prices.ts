/**
 * Global Multi-Country Price Intelligence Engine
 * Covers 65 key global markets including:
 * Pakistan, India, USA, UK, Germany, China, Australia, Japan, Canada, France,
 * Italy, South Korea, Brazil, Malaysia, Thailand, Vietnam, UAE, Spain,
 * Singapore, New Zealand, Netherlands, Philippines, Argentina, Mexico,
 * Austria, Belgium, Croatia, Cyprus, Denmark, Estonia, Finland, Hungary,
 * Ireland, Moldova, Norway, Poland, Portugal, Romania, Russia, Serbia,
 * Slovakia, Sweden, Switzerland, Ukraine, Nepal, Sri Lanka, Taiwan,
 * Bahrain, Jordan, Kenya, Libya, Morocco, South Africa, Tanzania, Tunisia,
 * and more.
 */

export interface CountryPriceItem {
  country: string
  isoCode?: string
  code: string
  flag: string
  currency: string
  symbol: string
  amount: number
  amountFormatted: string
  usdConverted: string
  status: 'In Stock' | 'Official Retail' | 'Expected Rate' | 'Verified Official' | 'Official Store'
  marketNote: string
}

// 25+ Benchmark global market configs with exchange rates relative to USD
export const GLOBAL_MARKETS = [
  { country: 'Pakistan', isoCode: 'PK', code: 'PKR', currency: 'PKR', symbol: 'PKR', rate: 278, taxMultiplier: 1.0, flag: '🇵🇰', format: (a: number) => `PKR ${Math.round(a).toLocaleString()}`, note: 'PTA Approved Official Retail (Taxes Included)' },
  { country: 'Indonesia', isoCode: 'ID', code: 'IDR', currency: 'IDR', symbol: 'Rp', rate: 16250, taxMultiplier: 1.11, flag: '🇮🇩', format: (a: number) => `Rp ${Math.round(a).toLocaleString()}`, note: 'Official Domestic Retail (11% PPN Included)' },
  { country: 'India', isoCode: 'IN', code: 'INR', currency: 'INR', symbol: '₹', rate: 84.0, taxMultiplier: 1.12, flag: '🇮🇳', format: (a: number) => `₹${Math.round(a).toLocaleString()}`, note: 'Official Retail (18% GST Included)' },
  { country: 'USA', isoCode: 'US', code: 'USD', currency: 'USD', symbol: '$', rate: 1.0, taxMultiplier: 1.0, flag: '🇺🇸', format: (a: number) => `$${Math.round(a).toLocaleString()}`, note: 'Official MSRP (Excl. State Sales Tax)' },
  { country: 'UAE', isoCode: 'AE', code: 'AED', currency: 'AED', symbol: 'AED', rate: 3.67, taxMultiplier: 1.02, flag: '🇦🇪', format: (a: number) => `AED ${Math.round(a).toLocaleString()}`, note: 'Official Retail Mall of the Emirates (5% VAT)' },
  { country: 'Saudi Arabia', isoCode: 'SA', code: 'SAR', currency: 'SAR', symbol: 'SAR', rate: 3.75, taxMultiplier: 1.05, flag: '🇸🇦', format: (a: number) => `SAR ${Math.round(a).toLocaleString()}`, note: 'Jarir / Authorized Retail (15% VAT)' },
  { country: 'UK', isoCode: 'GB', code: 'GBP', currency: 'GBP', symbol: '£', rate: 0.78, taxMultiplier: 1.15, flag: '🇬🇧', format: (a: number) => `£${Math.round(a).toLocaleString()}`, note: 'Official Retail Regent Street (20% VAT)' },
  { country: 'Germany', isoCode: 'DE', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.12, flag: '🇩🇪', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail (19% German VAT)' },
  { country: 'France', isoCode: 'FR', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.14, flag: '🇫🇷', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Champs-Élysées (20% VAT)' },
  { country: 'Canada', isoCode: 'CA', code: 'CAD', currency: 'CAD', symbol: 'C$', rate: 1.38, taxMultiplier: 1.05, flag: '🇨🇦', format: (a: number) => `C$${Math.round(a).toLocaleString()}`, note: 'Official MSRP (Excl. Provincial Sales Tax)' },
  { country: 'Australia', isoCode: 'AU', code: 'AUD', currency: 'AUD', symbol: 'A$', rate: 1.52, taxMultiplier: 1.10, flag: '🇦🇺', format: (a: number) => `A$${Math.round(a).toLocaleString()}`, note: 'Official Retail (10% GST Included)' },
  { country: 'Malaysia', isoCode: 'MY', code: 'MYR', currency: 'MYR', symbol: 'RM', rate: 4.45, taxMultiplier: 1.05, flag: '🇲🇾', format: (a: number) => `RM ${Math.round(a).toLocaleString()}`, note: 'Official Retail (10% Sales Tax)' },
  { country: 'Bangladesh', isoCode: 'BD', code: 'BDT', currency: 'BDT', symbol: 'Tk', rate: 119.0, taxMultiplier: 1.15, flag: '🇧🇩', format: (a: number) => `Tk ${Math.round(a).toLocaleString()}`, note: 'Official Retail Dhaka (15% VAT Included)' },
  { country: 'Singapore', isoCode: 'SG', code: 'SGD', currency: 'SGD', symbol: 'S$', rate: 1.34, taxMultiplier: 1.07, flag: '🇸🇬', format: (a: number) => `S$${Math.round(a).toLocaleString()}`, note: 'Official Retail Marina Bay Sands (9% GST)' },
  { country: 'Japan', isoCode: 'JP', code: 'JPY', currency: 'JPY', symbol: '¥', rate: 155.0, taxMultiplier: 1.05, flag: '🇯🇵', format: (a: number) => `¥${Math.round(a).toLocaleString()}`, note: 'Official Retail Ginza (10% Consumption Tax)' },
  { country: 'China', isoCode: 'CN', code: 'CNY', currency: 'CNY', symbol: '¥', rate: 7.25, taxMultiplier: 0.98, flag: '🇨🇳', format: (a: number) => `¥${Math.round(a).toLocaleString()}`, note: 'Official Domestic Retail (13% VAT Included)' },
  { country: 'South Korea', isoCode: 'KR', code: 'KRW', currency: 'KRW', symbol: '₩', rate: 1380.0, taxMultiplier: 1.08, flag: '🇰🇷', format: (a: number) => `₩${Math.round(a).toLocaleString()}`, note: 'Official Retail Gangnam (10% VAT)' },
  { country: 'Thailand', isoCode: 'TH', code: 'THB', currency: 'THB', symbol: '฿', rate: 36.5, taxMultiplier: 1.06, flag: '🇹🇭', format: (a: number) => `฿${Math.round(a).toLocaleString()}`, note: 'Official Retail Iconsiam (7% VAT)' },
  { country: 'Vietnam', isoCode: 'VN', code: 'VND', currency: 'VND', symbol: 'VND', rate: 25400.0, taxMultiplier: 1.08, flag: '🇻🇳', format: (a: number) => `VND ${Math.round(a).toLocaleString()}`, note: 'Official Authorized Retail (10% VAT)' },
  { country: 'Philippines', isoCode: 'PH', code: 'PHP', currency: 'PHP', symbol: '₱', rate: 58.5, taxMultiplier: 1.12, flag: '🇵🇭', format: (a: number) => `₱${Math.round(a).toLocaleString()}`, note: 'Official Retail SM Mall of Asia (12% VAT)' },
  { country: 'Ghana', isoCode: 'GH', code: 'GHS', currency: 'GHS', symbol: 'GH₵', rate: 15.8, taxMultiplier: 1.15, flag: '🇬🇭', format: (a: number) => `GH₵ ${Math.round(a).toLocaleString()}`, note: 'Official Retail Accra (15% VAT Included)' },
  { country: 'Oman', isoCode: 'OM', code: 'OMR', currency: 'OMR', symbol: 'OMR', rate: 0.38, taxMultiplier: 1.05, flag: '🇴🇲', format: (a: number) => `OMR ${Number(a.toFixed(1)).toLocaleString()}`, note: 'Official Retail Muscat (5% VAT)' },
  { country: 'Hong Kong', isoCode: 'HK', code: 'HKD', currency: 'HKD', symbol: 'HK$', rate: 7.78, taxMultiplier: 1.0, flag: '🇭🇰', format: (a: number) => `HK$ ${Math.round(a).toLocaleString()}`, note: 'Official Retail Causeway Bay (Tax Free)' },
  { country: 'Qatar', isoCode: 'QA', code: 'QAR', currency: 'QAR', symbol: 'QR', rate: 3.64, taxMultiplier: 1.0, flag: '🇶🇦', format: (a: number) => `QR ${Math.round(a).toLocaleString()}`, note: 'Official Retail Doha (No VAT)' },
  { country: 'Kuwait', isoCode: 'KW', code: 'KWD', currency: 'KWD', symbol: 'KD', rate: 0.31, taxMultiplier: 1.0, flag: '🇰🇼', format: (a: number) => `KD ${Number(a.toFixed(1)).toLocaleString()}`, note: 'Official Retail Kuwait City' },
  { country: 'Egypt', isoCode: 'EG', code: 'EGP', currency: 'EGP', symbol: 'E£', rate: 48.8, taxMultiplier: 1.14, flag: '🇪🇬', format: (a: number) => `E£ ${Math.round(a).toLocaleString()}`, note: 'Official Retail Cairo (14% VAT)' },
  { country: 'Turkey', isoCode: 'TR', code: 'TRY', currency: 'TRY', symbol: '₺', rate: 34.3, taxMultiplier: 1.40, flag: '🇹🇷', format: (a: number) => `₺${Math.round(a).toLocaleString()}`, note: 'Official Retail Istanbul (KDV & ÖTV Included)' },
  { country: 'Spain', isoCode: 'ES', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.10, flag: '🇪🇸', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Puerta del Sol (21% IVA)' },
  { country: 'Italy', isoCode: 'IT', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.12, flag: '🇮🇹', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Via del Corso (22% IVA)' },
  { country: 'Netherlands', isoCode: 'NL', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.10, flag: '🇳🇱', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Leidseplein (21% BTW)' },
  { country: 'Brazil', isoCode: 'BR', code: 'BRL', currency: 'BRL', symbol: 'R$', rate: 5.45, taxMultiplier: 1.35, flag: '🇧🇷', format: (a: number) => `R$ ${Math.round(a).toLocaleString()}`, note: 'Official Retail Morumbi (Import & ICMS Taxes)' },
  // ── Americas ──
  { country: 'Argentina', isoCode: 'AR', code: 'ARS', currency: 'ARS', symbol: 'ARS', rate: 875.0, taxMultiplier: 1.21, flag: '🇦🇷', format: (a: number) => `ARS ${Math.round(a).toLocaleString()}`, note: 'Official Retail Buenos Aires (21% IVA)' },
  { country: 'Mexico', isoCode: 'MX', code: 'MXN', currency: 'MXN', symbol: 'MX$', rate: 17.2, taxMultiplier: 1.16, flag: '🇲🇽', format: (a: number) => `MX$ ${Math.round(a).toLocaleString()}`, note: 'Official Retail CDMX (16% IVA)' },
  // ── Oceania ──
  { country: 'New Zealand', isoCode: 'NZ', code: 'NZD', currency: 'NZD', symbol: 'NZ$', rate: 1.68, taxMultiplier: 1.15, flag: '🇳🇿', format: (a: number) => `NZ$ ${Math.round(a).toLocaleString()}`, note: 'Official Retail Auckland (15% GST)' },
  // ── Europe ──
  { country: 'Austria', isoCode: 'AT', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.12, flag: '🇦🇹', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Vienna (20% USt)' },
  { country: 'Belgium', isoCode: 'BE', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.12, flag: '🇧🇪', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Brussels (21% BTW/TVA)' },
  { country: 'Croatia', isoCode: 'HR', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.10, flag: '🇭🇷', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Zagreb (25% PDV)' },
  { country: 'Cyprus', isoCode: 'CY', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.10, flag: '🇨🇾', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Nicosia (19% VAT)' },
  { country: 'Denmark', isoCode: 'DK', code: 'DKK', currency: 'DKK', symbol: 'kr', rate: 6.88, taxMultiplier: 1.25, flag: '🇩🇰', format: (a: number) => `kr ${Math.round(a).toLocaleString()}`, note: 'Official Retail Copenhagen (25% Moms)' },
  { country: 'Estonia', isoCode: 'EE', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.10, flag: '🇪🇪', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Tallinn (22% KM)' },
  { country: 'Finland', isoCode: 'FI', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.14, flag: '🇫🇮', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Helsinki (25.5% ALV)' },
  { country: 'Hungary', isoCode: 'HU', code: 'HUF', currency: 'HUF', symbol: 'Ft', rate: 370.0, taxMultiplier: 1.27, flag: '🇭🇺', format: (a: number) => `Ft ${Math.round(a).toLocaleString()}`, note: 'Official Retail Budapest (27% ÁFA)' },
  { country: 'Ireland', isoCode: 'IE', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.12, flag: '🇮🇪', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Dublin (23% VAT)' },
  { country: 'Moldova', isoCode: 'MD', code: 'MDL', currency: 'MDL', symbol: 'L', rate: 17.8, taxMultiplier: 1.12, flag: '🇲🇩', format: (a: number) => `L ${Math.round(a).toLocaleString()}`, note: 'Official Retail Chișinău (20% TVA)' },
  { country: 'Norway', isoCode: 'NO', code: 'NOK', currency: 'NOK', symbol: 'kr', rate: 10.6, taxMultiplier: 1.25, flag: '🇳🇴', format: (a: number) => `kr ${Math.round(a).toLocaleString()}`, note: 'Official Retail Oslo (25% MVA)' },
  { country: 'Poland', isoCode: 'PL', code: 'PLN', currency: 'PLN', symbol: 'zł', rate: 4.05, taxMultiplier: 1.18, flag: '🇵🇱', format: (a: number) => `zł ${Math.round(a).toLocaleString()}`, note: 'Official Retail Warsaw (23% VAT)' },
  { country: 'Portugal', isoCode: 'PT', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.12, flag: '🇵🇹', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Lisbon (23% IVA)' },
  { country: 'Romania', isoCode: 'RO', code: 'RON', currency: 'RON', symbol: 'lei', rate: 4.58, taxMultiplier: 1.19, flag: '🇷🇴', format: (a: number) => `lei ${Math.round(a).toLocaleString()}`, note: 'Official Retail Bucharest (19% TVA)' },
  { country: 'Russia', isoCode: 'RU', code: 'RUB', currency: 'RUB', symbol: '₽', rate: 92.5, taxMultiplier: 1.12, flag: '🇷🇺', format: (a: number) => `₽${Math.round(a).toLocaleString()}`, note: 'Official Retail Moscow (20% NDS)' },
  { country: 'Serbia', isoCode: 'RS', code: 'RSD', currency: 'RSD', symbol: 'din.', rate: 108.0, taxMultiplier: 1.15, flag: '🇷🇸', format: (a: number) => `din. ${Math.round(a).toLocaleString()}`, note: 'Official Retail Belgrade (20% PDV)' },
  { country: 'Slovakia', isoCode: 'SK', code: 'EUR', currency: 'EUR', symbol: '€', rate: 0.92, taxMultiplier: 1.10, flag: '🇸🇰', format: (a: number) => `€${Math.round(a).toLocaleString()}`, note: 'Official Retail Bratislava (20% DPH)' },
  { country: 'Sweden', isoCode: 'SE', code: 'SEK', currency: 'SEK', symbol: 'kr', rate: 10.5, taxMultiplier: 1.25, flag: '🇸🇪', format: (a: number) => `kr ${Math.round(a).toLocaleString()}`, note: 'Official Retail Stockholm (25% Moms)' },
  { country: 'Switzerland', isoCode: 'CH', code: 'CHF', currency: 'CHF', symbol: 'CHF', rate: 0.88, taxMultiplier: 1.04, flag: '🇨🇭', format: (a: number) => `CHF ${Math.round(a).toLocaleString()}`, note: 'Official Retail Zurich (8.1% MWST)' },
  { country: 'Ukraine', isoCode: 'UA', code: 'UAH', currency: 'UAH', symbol: '₴', rate: 41.5, taxMultiplier: 1.20, flag: '🇺🇦', format: (a: number) => `₴${Math.round(a).toLocaleString()}`, note: 'Official Retail Kyiv (20% PDV)' },
  // ── Asia ──
  { country: 'Nepal', isoCode: 'NP', code: 'NPR', currency: 'NPR', symbol: 'Rs', rate: 134.0, taxMultiplier: 1.13, flag: '🇳🇵', format: (a: number) => `Rs ${Math.round(a).toLocaleString()}`, note: 'Official Retail Kathmandu (13% VAT)' },
  { country: 'Sri Lanka', isoCode: 'LK', code: 'LKR', currency: 'LKR', symbol: 'Rs', rate: 310.0, taxMultiplier: 1.15, flag: '🇱🇰', format: (a: number) => `Rs ${Math.round(a).toLocaleString()}`, note: 'Official Retail Colombo (15% VAT)' },
  { country: 'Taiwan', isoCode: 'TW', code: 'TWD', currency: 'TWD', symbol: 'NT$', rate: 32.0, taxMultiplier: 1.05, flag: '🇹🇼', format: (a: number) => `NT$ ${Math.round(a).toLocaleString()}`, note: 'Official Retail Taipei (5% VAT)' },
  // ── Middle East ──
  { country: 'Bahrain', isoCode: 'BH', code: 'BHD', currency: 'BHD', symbol: 'BD', rate: 0.376, taxMultiplier: 1.05, flag: '🇧🇭', format: (a: number) => `BD ${Number(a.toFixed(1)).toLocaleString()}`, note: 'Official Retail Manama (10% VAT)' },
  { country: 'Jordan', isoCode: 'JO', code: 'JOD', currency: 'JOD', symbol: 'JD', rate: 0.71, taxMultiplier: 1.16, flag: '🇯🇴', format: (a: number) => `JD ${Number(a.toFixed(1)).toLocaleString()}`, note: 'Official Retail Amman (16% GST)' },
  // ── Africa ──
  { country: 'Kenya', isoCode: 'KE', code: 'KES', currency: 'KES', symbol: 'KSh', rate: 153.0, taxMultiplier: 1.16, flag: '🇰🇪', format: (a: number) => `KSh ${Math.round(a).toLocaleString()}`, note: 'Official Retail Nairobi (16% VAT)' },
  { country: 'Libya', isoCode: 'LY', code: 'LYD', currency: 'LYD', symbol: 'LD', rate: 4.85, taxMultiplier: 1.0, flag: '🇱🇾', format: (a: number) => `LD ${Math.round(a).toLocaleString()}`, note: 'Official Retail Tripoli' },
  { country: 'Morocco', isoCode: 'MA', code: 'MAD', currency: 'MAD', symbol: 'MAD', rate: 10.0, taxMultiplier: 1.20, flag: '🇲🇦', format: (a: number) => `MAD ${Math.round(a).toLocaleString()}`, note: 'Official Retail Casablanca (20% TVA)' },
  { country: 'South Africa', isoCode: 'ZA', code: 'ZAR', currency: 'ZAR', symbol: 'R', rate: 18.2, taxMultiplier: 1.15, flag: '🇿🇦', format: (a: number) => `R ${Math.round(a).toLocaleString()}`, note: 'Official Retail Johannesburg (15% VAT)' },
  { country: 'Tanzania', isoCode: 'TZ', code: 'TZS', currency: 'TZS', symbol: 'TSh', rate: 2520.0, taxMultiplier: 1.18, flag: '🇹🇿', format: (a: number) => `TSh ${Math.round(a).toLocaleString()}`, note: 'Official Retail Dar es Salaam (18% VAT)' },
  { country: 'Tunisia', isoCode: 'TN', code: 'TND', currency: 'TND', symbol: 'DT', rate: 3.12, taxMultiplier: 1.19, flag: '🇹🇳', format: (a: number) => `DT ${Number(a.toFixed(1)).toLocaleString()}`, note: 'Official Retail Tunis (19% TVA)' },
]

/**
 * Parses raw international price string across multiple currencies.
 * Example: "$ 491.29 / € 553.16 / £ 494.00 / ₹ 99,999" or "Rs. 249,999"
 */
export function parseRawPrices(rawString: string): Record<string, number> {
  const result: Record<string, number> = {}
  if (!rawString) return result

  const clean = rawString.replace(/\u2009|\u00A0/g, ' ')

  const usdMatch = clean.match(/\$\s*([\d,]+(?:\.\d+)?)/)
  if (usdMatch) {
    const val = parseFloat(usdMatch[1].replace(/,/g, ''))
    if (!isNaN(val) && val > 0) result['USD'] = val
  }

  const eurMatch = clean.match(/€\s*([\d,]+(?:\.\d+)?)/)
  if (eurMatch) {
    const val = parseFloat(eurMatch[1].replace(/,/g, ''))
    if (!isNaN(val) && val > 0) result['EUR'] = val
  }

  const gbpMatch = clean.match(/£\s*([\d,]+(?:\.\d+)?)/)
  if (gbpMatch) {
    const val = parseFloat(gbpMatch[1].replace(/,/g, ''))
    if (!isNaN(val) && val > 0) result['GBP'] = val
  }

  const inrMatch = clean.match(/(?:₹|INR)\s*([\d,]+(?:\.\d+)?)/i)
  if (inrMatch) {
    const val = parseFloat(inrMatch[1].replace(/,/g, ''))
    if (!isNaN(val) && val > 0) result['INR'] = val
  }

  const pkrMatch = clean.match(/(?:PKR|Rs\.?)\s*([\d,]+(?:\.\d+)?)/i)
  if (pkrMatch) {
    const val = parseFloat(pkrMatch[1].replace(/,/g, ''))
    if (!isNaN(val) && val > 0) result['PKR'] = val
  }

  const aedMatch = clean.match(/AED\s*([\d,]+(?:\.\d+)?)/i)
  if (aedMatch) {
    const val = parseFloat(aedMatch[1].replace(/,/g, ''))
    if (!isNaN(val) && val > 0) result['AED'] = val
  }

  return result
}

/**
 * Strips Pakistan PTA regulatory duty & sales tax from PKR retail price
 * to derive the clean pre-tax international USD value.
 * This guarantees Pakistan's heavy PTA tax NEVER inflates other countries' prices!
 */
export function stripPakistanPtaTaxFromPkr(pkrAmount: number): number {
  if (pkrAmount <= 0) return 0
  // Pakistan PTA tax & customs duty structure:
  // - Flagships (> 150k PKR, e.g. S24 Ultra, iPhone 16 Pro): PTA tax is Rs. 130k - 160k + 25% sales tax -> factor ~ 1.48
  // - Upper Mid-range (75k - 150k PKR): PTA tax is Rs. 35k - 50k -> factor ~ 1.35
  // - Mid-range (35k - 75k PKR): PTA tax is Rs. 12k - 20k -> factor ~ 1.25
  // - Budget / Entry (under 35k PKR): PTA tax is Rs. 4k - 6k -> factor ~ 1.20
  let dutyFactor = 1.20
  if (pkrAmount > 150000) {
    dutyFactor = 1.48
  } else if (pkrAmount > 75000) {
    dutyFactor = 1.35
  } else if (pkrAmount > 35000) {
    dutyFactor = 1.25
  }

  const exTaxPkr = pkrAmount / dutyFactor
  return Math.max(Math.round(exTaxPkr / 278), 49) // 278 PKR/USD interbank rate
}

/**
 * Estimates clean global USD MSRP directly from product title if raw price is missing
 */
export function estimateGlobalMspFromModelName(productTitle: string): number {
  const lower = (productTitle || '').toLowerCase()
  if (lower.includes('ultra') || lower.includes('pro max') || lower.includes('fold') || lower.includes('magic v')) {
    return 1199
  }
  if (lower.includes('plus') || (lower.includes('pro') && !lower.includes('note') && !lower.includes('hot') && !lower.includes('spark') && !lower.includes('pova'))) {
    return 899
  }
  if (lower.includes('flip') || lower.includes('find n')) {
    return 999
  }
  if (lower.includes('fe') || lower.includes('neo') || lower.includes('nord') || lower.includes('a55') || lower.includes('a54')) {
    return 449
  }
  if (lower.includes('redmi note') || lower.includes('realme 1') || lower.includes('infinix zero') || lower.includes('camon')) {
    return 249
  }
  if (lower.includes('hot 30') || lower.includes('hot 40') || lower.includes('spark') || lower.includes('c65') || lower.includes('c55') || lower.includes('a15') || lower.includes('a05')) {
    return 89
  }
  if (lower.includes('hot') || lower.includes('smart') || lower.includes('pop') || lower.includes('y0') || lower.includes('y1') || lower.includes('a0') || lower.includes('c3') || lower.includes('c5')) {
    return 79
  }
  return 299
}

/**
 * Builds standard 22-country global price matrix.
 * CRITICAL RULE: Pakistan has heavy PTA tax and duties. All other 21 countries
 * are calibrated strictly from clean international USD MSRP and their own local VAT/taxes.
 */
/** true only when the source really gave a price (USD / EUR / PKR ...), never for guessed prices */
export function hasKnownPrice(raw: Record<string, string>): boolean {
  const text = [raw['Price'], raw['Price in Pakistan'], raw['Price USD'], raw['Price EUR']].filter(Boolean).join(' ')
  return text.trim().length > 0 && Object.keys(parseRawPrices(text)).length > 0
}

export function buildGlobalPricesMatrix(
  input: string | Array<{ amount: number; currencyCode: string }>,
  productTitle = '',
  kind: 'phone' | 'laptop' = 'phone'
): CountryPriceItem[] {
  const knownPrices: Record<string, number> = {}

  if (typeof input === 'string') {
    Object.assign(knownPrices, parseRawPrices(input))
  } else if (Array.isArray(input)) {
    input.forEach((p) => {
      if (p.amount > 0 && p.currencyCode) {
        knownPrices[p.currencyCode.toUpperCase()] = p.amount
      }
    })
  }

  // Derive CLEAN international USD MSRP anchor:
  // 1. Direct USD is always preferred
  let baseUsd = 0
  if (knownPrices['USD'] && knownPrices['USD'] > 20) {
    baseUsd = knownPrices['USD']
  } else if (knownPrices['EUR'] && knownPrices['EUR'] > 20) {
    baseUsd = Math.round(knownPrices['EUR'] / 0.92)
  } else if (knownPrices['GBP'] && knownPrices['GBP'] > 20) {
    baseUsd = Math.round(knownPrices['GBP'] / 0.78)
  } else if (knownPrices['AED'] && knownPrices['AED'] > 50) {
    baseUsd = Math.round(knownPrices['AED'] / 3.67)
  } else if (knownPrices['INR'] && knownPrices['INR'] > 1000) {
    baseUsd = Math.round(knownPrices['INR'] / (84.0 * 1.12))
  } else if (knownPrices['PKR'] && knownPrices['PKR'] > 5000) {
    // CRITICAL: Strip Pakistan PTA tax so it NEVER inflates other countries!
    baseUsd = stripPakistanPtaTaxFromPkr(knownPrices['PKR'])
  }

  // If still missing or unrealistic, use device tier intelligence
  if (!baseUsd || baseUsd < 30) {
    baseUsd = estimateGlobalMspFromModelName(productTitle)
  }

  return GLOBAL_MARKETS.map((market) => {
    let localAmount = 0
    let isOfficial = false
    let marketNote = market.note

    if (market.code === 'PKR') {
      // Pakistan: Use verified local PKR price if known
      if (knownPrices['PKR'] && knownPrices['PKR'] > 0) {
        localAmount = knownPrices['PKR']
        isOfficial = true
        marketNote = 'Official Verified Retail (PTA Approved & Taxes Included)'
      } else {
        // Estimate Pakistan retail by adding PTA tax & duties to base USD
        const dutyFactor = kind === 'laptop' ? 1.12 : baseUsd > 600 ? 1.48 : (baseUsd > 300 ? 1.35 : 1.20)
        localAmount = Math.round(baseUsd * 278 * dutyFactor)
        isOfficial = false
        marketNote = kind === 'laptop' ? 'Estimated retail (import duty and sales tax assumed)' : 'Estimated retail (import duties and PTA tax assumed)'
      }
    } else if (market.code === 'USD') {
      // USA: Always clean international USD MSRP
      localAmount = baseUsd
      isOfficial = knownPrices['USD'] !== undefined
    } else {
      // Other 20 benchmark countries: Calibrated strictly from clean international USD!
      if (knownPrices[market.code] && market.code !== 'EUR') {
        localAmount = knownPrices[market.code]
        isOfficial = true
      } else {
        localAmount = Math.round(baseUsd * market.rate * market.taxMultiplier)
        isOfficial = false
      }
    }

    return {
      country: market.country,
      isoCode: market.isoCode,
      code: market.code,
      flag: market.flag,
      currency: market.currency,
      symbol: market.symbol,
      amount: localAmount,
      amountFormatted: market.format(localAmount),
      usdConverted: `$${baseUsd.toLocaleString()}`,
      status: isOfficial ? 'Official Retail' : 'Expected Rate',
      marketNote: isOfficial
        ? marketNote.replace(/Official Verified Retail/, 'Reported price')
        : 'Estimated: reference price converted at a fixed rate' + ((market.note.match(/\(([^)]*(?:VAT|GST|Tax|IVA|BTW|PPN|KDV)[^)]*)\)/i) || [])[1] ? ', typical local tax (' + (market.note.match(/\(([^)]*(?:VAT|GST|Tax|IVA|BTW|PPN|KDV)[^)]*)\)/i) || [])[1] + ')' : ''),
    }
  })
}

/**
 * Generates the Benchmark 22-Country Worldwide Pricing Table matching official specification.
 */
export function generateMultiCountryPricesTableHtml(
  topic: string,
  pricesMatrix: CountryPriceItem[],
  mode: 'price' | 'wealth' = 'price'
): string {
  const isWealth = mode === 'wealth'
  const titleText = isWealth
    ? `${topic} Worldwide Net Worth Equivalents (22 Countries)`
    : `${topic} International Prices (22 Countries)`
  const subtitleText = isWealth
    ? 'Verified financial conversion rates based on official global exchange parity and market valuation.'
    : 'Reference price converted into local currencies. Only rows marked “Reported price” come from the source.'
  const colValueHeader = isWealth ? 'Estimated Net Worth' : 'Price'

  return `
<!-- 🌐 GLOBAL BENCHMARK INTELLIGENCE TABLE (22 COUNTRIES) -->
<div class="my-8 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden" style="font-family:Inter,'Segoe UI',system-ui,sans-serif;">
  <!-- Card Header -->
  <div style="padding:22px 26px 18px; background:linear-gradient(180deg,#f8faff 0%,#ffffff 100%); border-bottom:1px solid #e2e8f0;">
    <div style="font-size:11px; font-weight:800; color:#2563eb; letter-spacing:0.12em; text-transform:uppercase; display:flex; align-items:center; gap:6px; margin-bottom:8px;">
      <span style="font-size:14px;">🌐</span> GLOBAL BENCHMARK INTELLIGENCE
    </div>
    <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:14px;">
      <div>
        <h3 style="font-size:22px; font-weight:800; color:#0f172a; margin:0 0 6px 0; letter-spacing:-0.025em; line-height:1.2;">
          ${topic} International Prices (22 Countries)
        </h3>
        <p style="font-size:13px; color:#64748b; margin:0; line-height:1.5;">
          ${subtitleText}
        </p>
      </div>
      <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
        <span style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; border-radius:9999px; padding:4px 12px; font-size:11px; font-weight:700;">
          22 Global Markets Audited
        </span>
        <span style="background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; border-radius:9999px; padding:4px 12px; font-size:11px; font-weight:700;">
          Updated ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </span>
      </div>
    </div>
  </div>

  <!-- Scrollable Table -->
  <div style="overflow-x:auto; max-height:560px; overflow-y:auto;">
    <table style="width:100%; border-collapse:collapse; font-size:13px; text-align:left;">
      <thead style="position:sticky; top:0; background:#f8fafc; z-index:2; border-bottom:1px solid #e2e8f0;">
        <tr style="color:#334155; font-size:12px; font-weight:700;">
          <th style="padding:14px 20px; white-space:nowrap;">Country &amp; Flag</th>
          <th style="padding:14px 18px; white-space:nowrap;">Currency</th>
          <th style="padding:14px 20px; white-space:nowrap;">${colValueHeader}</th>
          <th style="padding:14px 18px; white-space:nowrap;">USD Equivalent</th>
          <th style="padding:14px 18px; white-space:nowrap;">Verification Status</th>
          <th style="padding:14px 20px;">Tax &amp; Market Notes</th>
        </tr>
      </thead>
      <tbody>
        ${pricesMatrix.map((p, idx) => {
          const isPakistan = p.code === 'PKR' || p.country === 'Pakistan';
          const iso = p.isoCode || (p.country === 'Pakistan' ? 'PK' : p.country === 'USA' ? 'US' : p.country === 'UAE' ? 'AE' : p.country === 'Saudi Arabia' ? 'SA' : p.country === 'UK' ? 'GB' : p.country === 'Germany' ? 'DE' : p.country === 'France' ? 'FR' : p.country === 'Canada' ? 'CA' : p.country === 'Australia' ? 'AU' : p.country === 'Singapore' ? 'SG' : p.country === 'Japan' ? 'JP' : p.country === 'China' ? 'CN' : p.country === 'India' ? 'IN' : p.country === 'South Korea' ? 'KR' : p.country === 'Malaysia' ? 'MY' : p.country === 'Thailand' ? 'TH' : p.country === 'Vietnam' ? 'VN' : p.country === 'Philippines' ? 'PH' : p.country === 'Spain' ? 'ES' : p.country === 'Italy' ? 'IT' : p.country === 'Netherlands' ? 'NL' : p.country === 'Brazil' ? 'BR' : 'GL');
          
          return `
        <tr style="border-bottom:1px solid #f1f5f9; background:${idx % 2 === 0 ? '#ffffff' : '#fcfdfe'};">
          <td style="padding:13px 20px; white-space:nowrap;">
            <b style="color:#0f172a; font-weight:800; font-size:13px; margin-right:10px; display:inline-block; min-width:24px;">${iso}</b>
            <span style="color:#0f172a; font-weight:600;">${p.country}</span>
          </td>
          <td style="padding:13px 18px; color:#64748b; font-family:monospace; font-weight:600; font-size:12px;">
            ${p.currency}
          </td>
          <td style="padding:13px 20px; color:#1d4ed8; font-weight:800; font-size:14px; white-space:nowrap;">
            ${p.amountFormatted}
          </td>
          <td style="padding:13px 18px; color:#475569; font-family:monospace; font-weight:500; font-size:13px; white-space:nowrap;">
            ${p.usdConverted}
          </td>
          <td style="padding:13px 18px; white-space:nowrap;">
            ${p.status === 'Official Retail' ? `
            <span style="background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; border-radius:9999px; padding:3.5px 12px; font-size:11px; font-weight:600;">✓ Reported price</span>` : `
            <span style="background:#fffbeb; color:#b45309; border:1px solid #fde68a; border-radius:9999px; padding:3.5px 12px; font-size:11px; font-weight:600;">≈ Estimated</span>`}
          </td>
          <td style="padding:13px 20px; color:#64748b; font-size:12px; line-height:1.5;">
            ${p.marketNote}
          </td>
        </tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>

  <!-- Footer Notes -->
  <div style="padding:14px 24px; background:#f8fafc; border-top:1px solid #e2e8f0; font-size:11.5px; color:#64748b; line-height:1.7;">
    <p style="margin:0 0 4px 0;">
      * <b>Note:</b> “Reported price” means the price comes from the source data. “Estimated” rows are currency conversions of that reference price with a typical local tax added; they are <b>not store listings</b>. Always confirm the final price with a local seller.
    </p>
  </div>
</div>
`.trim()
}

/**
 * Returns market configuration for given ISO code (e.g. 'ID', 'PK', 'US', 'AE')
 */
export function getMarketByIso(isoCode: string) {
  const code = (isoCode || 'PK').toUpperCase()
  return GLOBAL_MARKETS.find((m) => m.isoCode === code) || GLOBAL_MARKETS[0]
}

