/**
 * Text and Brand Sanitizer
 * Strips competitor websites, third-party marketplaces, and affiliate domains
 * (such as Amazon, Daraz, GSMarena, Whatmobile, TechRadar, Flipkart, etc.)
 * from generated editorial articles and price tables so the publisher's content
 * remains 100% white-label and clean.
 */

const FORBIDDEN_COMPETITORS_AND_MARKETPLACES = [
  /\bamazon(?:\.com|\.pk|\.co\.uk|\.in)?\b/gi,
  /\bdaraz(?:\.pk|\.com|\.com\.bd)?\b/gi,
  /\bgsmarena(?:\.com)?\b/gi,
  /\bwhatmobile(?:\.com\.pk|\.com)?\b/gi,
  /\btechradar(?:\.com)?\b/gi,
  /\bphonearena(?:\.com)?\b/gi,
  /\bflipkart(?:\.com)?\b/gi,
  /\bnoon(?:\.com)?\b/gi,
  /\bbestbuy(?:\.com)?\b/gi,
  /\bwalmart(?:\.com)?\b/gi,
  /\baliexpress(?:\.com)?\b/gi,
  /\bebay(?:\.com)?\b/gi,
  /\bpricespy(?:\.co\.uk|\.com)?\b/gi,
  /\bpricena(?:\.com)?\b/gi,
  /\btomsguide(?:\.com)?\b/gi,
  /\bcnet(?:\.com)?\b/gi,
  /\btheverge(?:\.com)?\b/gi,
  /\bnotebookcheck(?:\.net)?\b/gi,
]

export function sanitizeBrandReferences(text: string): string {
  if (!text) return ''

  let sanitized = text
  for (const pattern of FORBIDDEN_COMPETITORS_AND_MARKETPLACES) {
    sanitized = sanitized.replace(pattern, 'Authorized Retail')
  }

  // Clean up any double words or awkward phrasing created by replacement
  sanitized = sanitized
    .replace(/Authorized Retail Authorized Retail/gi, 'Authorized Retailers')
    .replace(/at Authorized Retail/gi, 'at authorized retailers')
    .replace(/on Authorized Retail/gi, 'from verified distributors')
    .replace(/from Authorized Retail/gi, 'from authorized distributors')

  return sanitized
}

export function sanitizeSellerName(seller: string): string {
  if (!seller) return 'Authorized Retailer'

  const lower = seller.toLowerCase()
  if (
    lower.includes('amazon') ||
    lower.includes('daraz') ||
    lower.includes('gsmarena') ||
    lower.includes('whatmobile') ||
    lower.includes('techradar') ||
    lower.includes('pricespy') ||
    lower.includes('flipkart') ||
    lower.includes('noon') ||
    lower.includes('walmart')
  ) {
    return 'Authorized Retail Partner'
  }

  return seller
}
