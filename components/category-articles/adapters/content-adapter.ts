import * as cheerio from 'cheerio'
import { ProductCategory, detectProductCategory } from '@/lib/ai/specs-builder'
import { MarketConfig } from '@/lib/localization/country-context'
import { ParsedCategoryData } from '../types'
import { compactFacts, glanceFacts, isEmptyValue } from './compact-facts'

/** "comes with a TFT display, the unknown chipset, unknown of RAM, a Li-Ion battery battery." -> only what is known */
function tidyIntro(text: string): string {
  return text
    .replace(/,?\s*the\s+(?:unknown|unspecified|n\/a)?\s*chipset(?=[,.])/gi, '')
    .replace(/,\s*(?:unknown|unspecified|n\/a)?\s*of RAM(?=[,.])/gi, '')
    .replace(/,\s*an?\s+(?:unknown|unspecified|n\/a)\s+battery(?=[,.])/gi, '')
    .replace(/\bbattery battery\b/gi, 'battery')
    .replace(/\s*It was announced in (?:Not announced yet|unknown|unspecified|n\/a)\./gi, '')
}
import { splitSpecGroups } from './spec-groups'

/**
 * Extracts and adapts structured category data from post content,
 * ensuring clean rendering, real React calculators, and zero duplicate shells.
 */
export function adaptPostToCategoryData(
  post: {
    title: string
    content: string
    featuredImage?: { url: string; altText?: string | null; width?: number | null; height?: number | null } | null
    categories: Array<{ category: { name: string; slug: string } }>
  },
  category: ProductCategory,
  market: MarketConfig
): ParsedCategoryData {
  const html = post.content || ''
  const $ = cheerio.load(html)

  // 1. Clean Title
  const cleanTitle = post.title
    .replace(/(?:Price\s+in\s+[a-zA-Z\s]+|Price\s*&\s*Specs|Specifications|Full\s+Specs|Review|Net\s+Worth\s+202[0-9]|Net\s+Worth|Annual\s+Salary|Biography|Menu\s+Prices).*/gi, '')
    .trim() || post.title

  // Format restaurant title: {Restaurant Name} {Country} Menu Prices
  const countryLabel = market.code === 'US' ? 'USA' : market.code === 'GB' ? 'UK' : market.name
  const finalTitle = category === 'restaurants'
    ? `${cleanTitle} ${countryLabel} Menu Prices`
    : post.title

  // 2. Extract Hero Headline Price & Basis
  const headlinePrice =
    $('#spend').text().trim() ||
    $('.price-number').first().text().trim() ||
    $('.price-value').first().text().trim() ||
    ''

  const priceLabel =
    $('.price-label').first().text().trim() ||
    (category === 'restaurants'
      ? 'Typical Spend Per Person'
      : category === 'celebrities'
        ? 'Estimated Personal Net Worth'
        : `Verified Price in ${market.name}`)

  // 3. Extract Facts
  const facts: Array<{ label: string; value: string }> = []
  $('.facts .fact').each((_, el) => {
    const val = $(el).find('b').text().trim()
    const lbl = $(el).find('span').text().trim()
    if (val && lbl) {
      facts.push({ label: lbl, value: val })
    }
  })

  // 4. Extract Short Info
  const shortInfo = tidyIntro(
    $('#short-info p').first().text().trim() ||
    $('#short-info').text().replace(/Short info/i, '').trim() ||
    $('.intro p').first().text().trim()
  )

  // 5. Extract Specifications Groups
  const specGroups: Array<{ title: string; rows: Array<{ label: string; value: string }> }> = []
  $('#specifications .spec-group').each((_, el) => {
    const title = $(el).find('h3').text().trim() || 'Technical Specifications'
    const rows: Array<{ label: string; value: string }> = []
    $(el).find('table tr').each((_, tr) => {
      const th = $(tr).find('th').text().trim()
      const td = $(tr).find('td').text().trim()
      if (th && !isEmptyValue(td)) {
        rows.push({ label: th, value: td })
      }
    })
    if (rows.length > 0) {
      specGroups.push({ title, rows })
    }
  })

  // Fallback for specs if no .spec-group exists
  if (specGroups.length === 0) {
    const generalRows: Array<{ label: string; value: string }> = []
    $('#specifications table tr, .spec-table tr').each((_, tr) => {
      const th = $(tr).find('th').text().trim()
      const td = $(tr).find('td').text().trim()
      if (th && !isEmptyValue(td)) {
        generalRows.push({ label: th, value: td })
      }
    })
    if (generalRows.length > 0) {
      specGroups.push({ title: 'Product Specifications', rows: generalRows })
    }
  }

  // split the importer's catch-all "More specifications" table into proper sections
  if (category === 'mobile-phones' || category === 'laptops') {
    const split = splitSpecGroups(specGroups)
    specGroups.length = 0
    split.forEach((g) => specGroups.push(g))
  }

  // 6. Extract Pros & Cons
  let prosCons: ParsedCategoryData['prosCons'] = undefined
  const pros: string[] = []
  const cons: string[] = []

  $('#pros-cons .pros li, .pros li').each((_, el) => {
    const text = $(el).text().trim()
    if (text) pros.push(text)
  })

  $('#pros-cons .cons li, .cons li').each((_, el) => {
    const text = $(el).text().trim()
    if (text) cons.push(text)
  })

  if (pros.length > 0 || cons.length > 0) {
    prosCons = {
      prosTitle: $('#pros-cons .pros h3').text().trim() || 'What to know',
      consTitle: $('#pros-cons .cons h3').text().trim() || 'Keep in mind',
      pros,
      cons,
    }
  }

  // 7. Extract FAQs
  const faqs: Array<{ question: string; answer: string }> = []
  $('#faqs details, .faq-item').each((_, el) => {
    const q = $(el).find('summary').text().trim()
    const a = $(el).find('p').text().trim()
    if (q && a) {
      faqs.push({ question: q, answer: a })
    }
  })

  // 8. Extract PTA Breakdown (Mobiles only)
  let ptaBreakdown: ParsedCategoryData['ptaBreakdown'] = undefined
  if (category === 'mobile-phones') {
    const ptaRows: Array<{
      option: string
      handsetPrice: string
      ptaTax: string
      total: string
      statusBasis: string
    }> = []

    const ptaSelector = $('#pta-prices table tbody tr, #pta-approval table tbody tr, .pta-table tbody tr, section[id*="pta"] table tbody tr')
    ptaSelector.each((_, tr) => {
      const tds = $(tr).find('td')
      if (tds.length >= 4) {
        ptaRows.push({
          option: $(tds[0]).text().trim(),
          handsetPrice: $(tds[1]).text().trim(),
          ptaTax: $(tds[2]).text().trim(),
          total: $(tds[3]).text().trim(),
          statusBasis: tds.length >= 5 ? $(tds[4]).text().trim() : 'Official Customs Quote',
        })
      }
    })

    if (ptaRows.length > 0) {
      ptaBreakdown = {
        heading: $('#pta-prices h2, #pta-approval h2, section[id*="pta"] h2').first().text().trim() || 'PTA Tax & Official Customs Approval Breakdown',
        rows: ptaRows,
      }
    }
  }

  // 9. Extract Restaurant Details & Menu Tables
  let restaurantData: ParsedCategoryData['restaurantData'] = undefined
  if (category === 'restaurants') {
    const menuCategories: Array<{
      title: string
      category: string
      items: Array<{ name: string; serving: string; price: string }>
    }> = []

    $('#menu-tables .menu-category').each((_, el) => {
      const catTitle = $(el).find('h3').text().trim() || 'Menu'
      const items: Array<{ name: string; serving: string; price: string }> = []
      $(el).find('table tbody tr').each((_, tr) => {
        const tds = $(tr).find('td')
        if (tds.length >= 3) {
          items.push({
            name: $(tds[0]).text().trim(),
            serving: $(tds[1]).text().trim(),
            price: $(tds[2]).text().trim(),
          })
        }
      })
      if (items.length > 0) {
        menuCategories.push({
          title: catTitle,
          category: catTitle.replace(/\s*menu/i, '').trim(),
          items,
        })
      }
    })

    let city = market.code === 'US' ? 'New York City' : 'Karachi'
    let country = market.code === 'US' ? 'United States' : 'Pakistan'
    let cuisine = 'Contemporary Dining & Grills'
    let branchAddress = 'Main Gourmet Avenue'
    let openingHours = '12:00 PM – 11:30 PM (Daily)'
    let seating = 'Air-Conditioned Indoor Dining & Family Seating'
    let reservation = 'Walk-ins welcome · Advance booking recommended'

    $('#restaurant-details tr').each((_, tr) => {
      const label = $(tr).find('th').text().trim().toLowerCase()
      const val = $(tr).find('td').text().trim()
      if (label.includes('city')) city = val
      else if (label.includes('country')) country = val
      else if (label.includes('cuisine')) cuisine = val
      else if (label.includes('address')) branchAddress = val
      else if (label.includes('hours')) openingHours = val
      else if (label.includes('seating')) seating = val
      else if (label.includes('reservation')) reservation = val
    })

    const defaultSpend = market.currency === 'USD' ? '$75 – $110' : 'PKR 2,500'
    restaurantData = {
      spendPerPerson: headlinePrice || defaultSpend,
      cuisine,
      city,
      branchAddress,
      openingHours,
      seatingFacilities: seating,
      reservationPolicy: reservation,
      taxNote: $('#tax-note').text().trim(),
      menuCategories,
    }
  }

  // 10. Extract Celebrity Financials
  let celebrityFinancials: ParsedCategoryData['celebrityFinancials'] = undefined
  if (category === 'celebrities') {
    let assets = ''
    let liabilities = ''
    let annualEarnings = ''
    let careerEarnings = ''
    let businessInterests = ''
    let luxuryAssets = ''

    $('#worldwide table tr, .spec-table tr').each((_, tr) => {
      const th = $(tr).find('th').text().trim().toLowerCase()
      const td = $(tr).find('td').text().trim()
      if (th.includes('holding') || th.includes('asset')) assets = td
      else if (th.includes('liabilit') || th.includes('debt')) liabilities = td
      else if (th.includes('annual') || th.includes('salary') || th.includes('income')) annualEarnings = td
      else if (th.includes('lifetime') || th.includes('career')) careerEarnings = td
      else if (th.includes('business') || th.includes('equity')) businessInterests = td
      else if (th.includes('real estate') || th.includes('luxury')) luxuryAssets = td
    })

    celebrityFinancials = {
      estimatedNetWorthRange: headlinePrice || '$150 Million',
      currency: market.currencySymbol || '$',
      asOfDate: 'Current',
      assets: assets || undefined,
      liabilities: liabilities || undefined,
      netAssets: assets && liabilities ? undefined : undefined,
      annualEarnings: annualEarnings || undefined,
      careerEarnings: careerEarnings || undefined,
      businessInterests: businessInterests || undefined,
      luxuryAssets: luxuryAssets || undefined,
    }
  }

  // 11. Extract Names Data (Baby & Islamic Names)
  let namesData: ParsedCategoryData['namesData'] = undefined
  if (category === 'names') {
    const arabic = $('.name-art .arabic, .arabic').first().text().trim()
    const translit = $('.name-art small').first().text().trim()
    const fieldNotes: Array<{ index: string; title: string; body: string }> = []

    $('#field-notes .story, .story-grid .story').each((_, el) => {
      const idx = $(el).find('.story-index').text().trim() || 'NOTE'
      const title = $(el).find('h3').text().trim()
      const body = $(el).find('p').text().trim()
      if (title && body) {
        fieldNotes.push({ index: idx, title, body })
      }
    })

    let origin = ''
    let gender = ''
    let pronunciation = ''
    $('.highlight, .highlights .highlight').each((_, el) => {
      const lbl = $(el).find('.highlight-label').text().trim().toLowerCase()
      const val = $(el).find('strong').text().trim()
      if (lbl.includes('origin') || lbl.includes('language')) origin = val
      else if (lbl.includes('gender')) gender = val
      else if (lbl.includes('pronunciation')) pronunciation = val
    })

    namesData = {
      meaning: headlinePrice || 'Luminous; radiant light',
      arabicScript: arabic || undefined,
      transliteration: translit || undefined,
      languageOfOrigin: origin || undefined,
      genderUsage: gender || undefined,
      pronunciation: pronunciation || undefined,
      fieldNotes: fieldNotes.length > 0 ? fieldNotes : undefined,
    }
  }

  // 12. Extract Price Breakdown Table
  let priceBreakdown: ParsedCategoryData['priceBreakdown'] = undefined
  const breakdownRows: Array<{ component: string; price: string; scope?: string }> = []
  $('#worldwide table tbody tr, .prices-table tbody tr').each((_, tr) => {
    const tds = $(tr).find('td')
    if (tds.length >= 2) {
      breakdownRows.push({
        component: $(tds[0]).text().trim(),
        price: $(tds[1]).text().trim(),
        scope: tds.length >= 3 ? $(tds[2]).text().trim() : undefined,
      })
    }
  })

  if (breakdownRows.length > 0 && category !== 'restaurants') {
    priceBreakdown = {
      title: $('#worldwide h2').text().trim() || 'Verified Price & Cost Breakdown',
      subtitle: $('#worldwide .section-note').text().trim() || undefined,
      rows: breakdownRows,
    }
  }

  // 13. In-depth guide sections (written from competitor headings; shown after the specs)
  const editorialSections: NonNullable<ParsedCategoryData['editorialSections']> = []
  $('#editorial .ed-item').each((_, el) => {
    const lvl = ($(el).attr('data-level') || 'h2') as 'h2' | 'h3' | 'h4'
    const heading = $(el).children().first().text().trim()
    const p = $(el).find('p').first()
    const text = p.text().replace(/\s+/g, ' ').trim()
    if (!heading || !text) return
    const bold = p.find('strong').map((_i, b) => $(b).text().trim()).get().filter(Boolean)
    editorialSections.push({ level: lvl === 'h3' || lvl === 'h4' ? lvl : 'h2', heading, text, bold })
  })
  const editorialTitle = $('#editorial > h2').first().text().trim() || undefined

  // Handle restaurant image resolution: prefer real uploaded photo over canvas banner
  let resolvedImageUrl = post.featuredImage?.url || undefined
  if (category === 'restaurants') {
    if (!resolvedImageUrl || resolvedImageUrl.includes('-official.webp') || resolvedImageUrl.includes('canvas')) {
      const slugName = post.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      resolvedImageUrl = `/uploads/restaurants/${slugName}.png`
    }
  }

  return {
    title: finalTitle,
    cleanTitle,
    category,
    country: market.name,
    currency: market.currency,
    imageUrl: resolvedImageUrl,
    imageAlt: post.featuredImage?.altText || finalTitle,
    headlinePrice: headlinePrice || undefined,
    priceLabel,
    facts: glanceFacts(compactFacts(facts), specGroups, category),
    imageWide: !!(post.featuredImage?.width && post.featuredImage?.height && post.featuredImage.width / post.featuredImage.height > 1.5),
    shortInfo: shortInfo || undefined,
    priceBreakdown,
    ptaBreakdown,
    specGroups,
    prosCons,
    faqs: category === 'celebrities' || category === 'restaurants' ? undefined : faqs, // Celebrities & Restaurants have no FAQs
    celebrityFinancials,
    restaurantData,
    namesData,
    editorialTitle,
    editorialSections: editorialSections.length > 0 ? editorialSections : undefined,
    rawHtml: html,
  }
}
