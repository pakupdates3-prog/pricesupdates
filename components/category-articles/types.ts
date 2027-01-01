import { ProductCategory } from '@/lib/ai/specs-builder'
import { MarketConfig } from '@/lib/localization/country-context'

export interface CategoryArticleProps {
  /** the visitor's country price for the hero box (phones/laptops); when set it replaces the price stored in the article */
  heroPrice?: { amount: string; label: string; available: boolean; verified: boolean; note?: string }
  post: {
    id: string
    title: string
    slug: string
    content: string
    excerpt?: string | null
    status: string
    publishedAt?: Date | null
    createdAt: Date
    updatedAt: Date
    author?: { name: string } | null
    featuredImage?: {
      url: string
      altText?: string | null
    } | null
    categories: Array<{
      categoryId: string
      category: {
        id: string
        name: string
        slug: string
      }
    }>
  }
  category: ProductCategory
  market: MarketConfig
  countryCode: string
}

export interface ParsedCategoryData {
  title: string
  cleanTitle: string
  category: ProductCategory
  country: string
  currency: string
  imageUrl?: string
  imageAlt?: string
  imageWide?: boolean

  // Hero Fields
  headlinePrice?: string
  priceLabel?: string
  priceBasis?: string
  isEstimated?: boolean
  isVerified?: boolean

  // Key Facts (Top cards/pills)
  facts: Array<{ label: string; value: string }>

  // Short Info paragraph
  shortInfo?: string

  // Price Tables / Breakdown
  priceBreakdown?: {
    title: string
    subtitle?: string
    rows: Array<{
      component: string
      price: string
      scope?: string
      status?: 'Verified' | 'Estimated'
    }>
    footnote?: string
  }

  // Worldwide Price Rows (Mobiles, Laptops, Batteries)
  worldwidePrices?: Array<{
    country: string
    price: string
    status: 'Verified' | 'Estimated'
    basis: string
    currency: string
  }>

  // PTA Tax Breakdown (Mobiles only)
  ptaBreakdown?: {
    heading: string
    rows: Array<{
      option: string
      handsetPrice: string
      ptaTax: string
      total: string
      statusBasis: string
    }>
  }

  // Specifications
  specGroups: Array<{
    title: string
    rows: Array<{
      label: string
      value: string
    }>
  }>

  // Pros & Cons (Centered H3 with two equal boxes)
  prosCons?: {
    prosTitle?: string
    consTitle?: string
    pros: string[]
    cons: string[]
  }

  // Short SEO sections (competitor headings, 2-3 sentences each), shown AFTER specs and prices
  editorialTitle?: string
  editorialSections?: Array<{ level: 'h2' | 'h3' | 'h4'; heading: string; text: string; bold: string[] }>

  // FAQs
  faqs?: Array<{
    question: string
    answer: string
  }>

  // Celebrity Financial Intelligence
  celebrityFinancials?: {
    estimatedNetWorthRange?: string
    currency?: string
    asOfDate?: string
    assets?: string
    liabilities?: string
    netAssets?: string
    annualEarnings?: string
    careerEarnings?: string
    businessInterests?: string
    luxuryAssets?: string
    sourcesMethodologyNote?: string
  }

  // Restaurant Menu & Details
  restaurantData?: {
    spendPerPerson: string
    cuisine: string
    city: string
    branchAddress: string
    openingHours: string
    seatingFacilities: string
    reservationPolicy: string
    taxNote?: string
    menuCategories: Array<{
      title: string
      category: string
      items: Array<{
        name: string
        serving: string
        price: string
      }>
    }>
  }

  // Hotel Stay Details
  hotelData?: {
    starRating?: string
    cityArea?: string
    roomTariffs: Array<{
      roomType: string
      nightlyPrice: string
      inclusions: string
      cancellation: string
    }>
    propertyDetails: Array<{
      label: string
      value: string
    }>
  }

  // Solar & Inverter specific attributes
  solarData?: {
    productType: 'panel' | 'inverter'
    panelWatts?: number
    inverterKw?: number
    mpptCount?: string
    batteryCompatibility?: string
    efficiency?: string
    warranty?: string
  }

  // Water pump specific attributes
  pumpData?: {
    motorHp?: string
    pumpType?: string
    operatingFlow?: string
    operatingHead?: string
    maxHead?: string
    maxFlow?: string
  }

  // Baby & Islamic Names specific attributes
  namesData?: {
    meaning?: string
    arabicScript?: string
    transliteration?: string
    languageOfOrigin?: string
    genderUsage?: string
    pronunciation?: string
    fieldNotes?: Array<{ index: string; title: string; body: string }>
  }

  // Raw HTML fallback if non-parsed sections exist
  rawHtml?: string
}
