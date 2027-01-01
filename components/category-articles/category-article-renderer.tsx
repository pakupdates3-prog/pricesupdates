'use client'

import React, { useMemo } from 'react'
import { CategoryArticleProps, ParsedCategoryData } from './types'
import { adaptPostToCategoryData } from './adapters/content-adapter'
import { CategoryScopedStyles } from './components/category-styles'
import { CategoryHero } from './components/category-hero'
import { StickyJumpBar, JumpLink } from './components/sticky-jump-bar'
import { ProsConsSection } from './components/pros-cons-section'
import { NativeFaqSection } from './components/native-faq-section'
import { PtaBreakdownSection } from './components/pta-breakdown-section'
import { CelebrityFinancials } from './components/celebrity-financials'
import { RestaurantMenuSection } from './components/restaurant-menu-section'
import { SolarArrayCalculator } from './calculators/solar-array-calculator'
import { PumpDynamicHeadCalculator } from './calculators/pump-dynamic-head-calculator'
import { CheckCircle, Info, Layers, Tag, BookOpen } from 'lucide-react'

/** Renders text with the NLP words in bold (React nodes only, no raw HTML). */
function BoldText({ text, bold }: { text: string; bold: string[] }) {
  const terms = Array.from(new Set(bold.filter((b) => b.length > 1))).sort((a, b) => b.length - a.length)
  if (terms.length === 0) return <>{text}</>
  const esc = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const parts = text.split(new RegExp('(' + esc.join('|') + ')', 'g'))
  return (
    <>
      {parts.map((part, i) =>
        terms.includes(part) ? <strong key={i} className="font-semibold text-slate-900 dark:text-white">{part}</strong> : <React.Fragment key={i}>{part}</React.Fragment>
      )}
    </>
  )
}

export function CategoryArticleRenderer({
  post,
  category,
  market,
  countryCode,
  heroPrice,
}: CategoryArticleProps) {
  // Parse and adapt content to typed category structure
  const data: ParsedCategoryData = useMemo(() => {
    const d = adaptPostToCategoryData(post, category, market)
    if (heroPrice) {
      // the article's own price table holds estimates for many countries: show this country's shop price, or nothing
      d.priceBreakdown = heroPrice.available
        ? {
            title: heroPrice.label,
            subtitle: heroPrice.note,
            rows: [{ component: 'Starting price', price: heroPrice.amount, scope: 'Current shop price', status: 'Verified' }],
          }
        : undefined
      if (!heroPrice.available || String(countryCode || '').toUpperCase() !== 'PK') d.ptaBreakdown = undefined
      if (!heroPrice.available) {
        // questions and guide sections that quote an amount would bring the estimate back
        const quotesPrice = (x: unknown) => /(?:PKR|Rs\.?|INR|AED|USD|\$|₹|€|£)\s?\d[\d,]{2,}/.test(JSON.stringify(x))
        d.faqs = d.faqs?.filter((x) => !quotesPrice(x))
        d.editorialSections = d.editorialSections?.filter((x) => !quotesPrice(x))
      }
    }
    return d
  }, [post, category, market, heroPrice, countryCode])

  // Construct category-tailored jump navigation links
  const jumpLinks: JumpLink[] = useMemo(() => {
    const links: JumpLink[] = []

    if (category === 'names') {
      links.push({ id: 'overview', label: 'Overview' })
      links.push({ id: 'specifications', label: 'Meaning & Origin' })
      if (data.namesData?.fieldNotes && data.namesData.fieldNotes.length > 0) {
        links.push({ id: 'field-notes', label: 'Field Notes' })
      }
      if (data.prosCons) links.push({ id: 'pros-cons', label: 'Key Points' })
      if (data.faqs && data.faqs.length > 0) links.push({ id: 'faqs', label: 'FAQs' })
      return links
    }

    if (category === 'restaurants') {
      links.push({ id: 'restaurant-details', label: 'Visiting & Branch' })
      links.push({ id: 'menu-tables', label: 'Full Menu & Prices' })
      return links
    }

    if (category === 'celebrities') {
      links.push({ id: 'worldwide', label: 'Net Worth & Valuation' })
      if (data.specGroups && data.specGroups.length > 0) {
        links.push({ id: 'specifications', label: 'Career & Assets' })
      }
      return links
    }

    // Default structure for devices, vehicles, power, water
    if (data.shortInfo) {
      links.push({ id: 'short-info', label: 'Overview' })
    }

    if (data.priceBreakdown && data.priceBreakdown.rows.length > 0) {
      links.push({
        id: 'worldwide',
        label:
          category === 'cars' || category === 'bikes'
            ? 'Pricing & On-Road'
            : category === 'hotels'
              ? 'Room Tariffs'
              : 'Prices & Rates',
      })
    }

    if (category === 'mobile-phones' && data.ptaBreakdown) {
      links.push({ id: 'pta-approval', label: 'PTA Tax' })
    }

    if (category === 'solar-power') {
      links.push({ id: 'solar-calculator', label: 'Array Calculator' })
    }

    if (category === 'water-pumps') {
      links.push({ id: 'pump-calculator', label: 'Head Calculator' })
    }

    if (data.specGroups && data.specGroups.length > 0) {
      links.push({
        id: 'specifications',
        label:
          category === 'hotels'
            ? 'Property Details'
            : category === 'cars' || category === 'bikes'
              ? 'Vehicle Specs'
              : 'Full Specs',
      })
    }

    if (data.editorialSections && data.editorialSections.length > 0) {
      links.push({ id: 'editorial', label: 'In-Depth Guide' })
    }

    if (data.prosCons && (data.prosCons.pros.length > 0 || data.prosCons.cons.length > 0)) {
      links.push({ id: 'pros-cons', label: 'Pros & Cons' })
    }

    if (data.faqs && data.faqs.length > 0) {
      links.push({ id: 'faqs', label: 'FAQs' })
    }

    return links
  }, [category, data])

  return (
    <div className="cat-article-wrapper">
      <CategoryScopedStyles />

      <article className="cat-article space-y-10">
        {/* Category Hero Banner */}
        <CategoryHero
          title={data.title}
          category={category}
          country={market.name}
          currency={market.currency}
          imageUrl={data.imageUrl}
          imageAlt={data.imageAlt}
          imageWide={data.imageWide}
          headlinePrice={heroPrice?.amount || data.headlinePrice}
          priceLabel={heroPrice?.label || data.priceLabel}
          isEstimated={data.isEstimated}
          priceMissing={heroPrice ? !heroPrice.available : false}
          isVerified={heroPrice ? heroPrice.verified : data.isVerified}
          facts={data.facts}
        />

        {/* Dedicated Baby & Islamic Names Script Artwork */}
        {category === 'names' && data.namesData && (
          <div className="name-art-card p-6 sm:p-8 rounded-2xl bg-gradient-to-b from-emerald-50/70 to-teal-50/40 dark:from-emerald-950/20 dark:to-teal-950/10 border border-emerald-200/80 dark:border-emerald-800/40 text-center">
            {data.namesData.arabicScript && (
              <div
                className="arabic text-5xl sm:text-7xl font-serif text-emerald-800 dark:text-emerald-300 py-4"
                lang="ar"
                dir="rtl"
              >
                {data.namesData.arabicScript}
              </div>
            )}
            {data.namesData.transliteration && (
              <p className="text-xs uppercase tracking-widest font-bold text-emerald-700/80 dark:text-emerald-400 mt-1">
                {data.namesData.transliteration}
              </p>
            )}
            <div className="mt-4 inline-block px-4 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-200 text-xs font-semibold">
              Meaning: <strong>{data.namesData.meaning || data.headlinePrice}</strong>
            </div>
          </div>
        )}

        {/* Sticky On-Page Jump Navigation Bar */}
        {jumpLinks.length > 1 && <StickyJumpBar links={jumpLinks} />}

        {/* Short Info / Overview Section */}
        {data.shortInfo && (
          <section id="short-info" className="article-section">
            <div className="flex items-center gap-2 mb-2">
              <Info className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
                {category === 'names' ? 'Overview & Origin' : 'Short Info & Overview'}
              </h2>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {data.shortInfo}
            </p>
          </section>
        )}

        {/* Celebrity Net Worth & Assets Dossier (Strictly No Pros/Cons or FAQs) */}
        {category === 'celebrities' && data.celebrityFinancials && (
          <CelebrityFinancials
            name={data.cleanTitle}
            estimatedNetWorthRange={data.celebrityFinancials.estimatedNetWorthRange}
            currency={data.celebrityFinancials.currency}
            asOfDate={data.celebrityFinancials.asOfDate}
            assets={data.celebrityFinancials.assets}
            liabilities={data.celebrityFinancials.liabilities}
            netAssets={data.celebrityFinancials.netAssets}
            annualEarnings={data.celebrityFinancials.annualEarnings}
            careerEarnings={data.celebrityFinancials.careerEarnings}
            businessInterests={data.celebrityFinancials.businessInterests}
            luxuryAssets={data.celebrityFinancials.luxuryAssets}
          />
        )}

        {/* Restaurant Menu & Branch Details (Single Country, Categorized Tables, No FAQs) */}
        {category === 'restaurants' && data.restaurantData && (
          <RestaurantMenuSection
            restaurantName={data.cleanTitle}
            country={market.name}
            currency={market.currency}
            spendPerPerson={data.restaurantData.spendPerPerson}
            cuisine={data.restaurantData.cuisine}
            city={data.restaurantData.city}
            branchAddress={data.restaurantData.branchAddress}
            openingHours={data.restaurantData.openingHours}
            seatingFacilities={data.restaurantData.seatingFacilities}
            reservationPolicy={data.restaurantData.reservationPolicy}
            taxNote={data.restaurantData.taxNote}
            menuCategories={data.restaurantData.menuCategories}
          />
        )}

        {/* Standard Verified Price / Cost Breakdown Table (Non-Restaurant, Non-Celebrity) */}
        {category !== 'restaurants' &&
          category !== 'celebrities' &&
          data.priceBreakdown &&
          data.priceBreakdown.rows.length > 0 && (
            <section id="worldwide" className="article-section">
              <div className="flex items-center gap-2 mb-2">
                <Tag className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
                  {data.priceBreakdown.title || `Verified Price in ${market.name}`}
                </h2>
              </div>

              {data.priceBreakdown.subtitle && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-4">
                  {data.priceBreakdown.subtitle}
                </p>
              )}

              <div className="table-scroll">
                <table className="prices-table">
                  <thead>
                    <tr>
                      <th scope="col">
                        {category === 'cars' || category === 'bikes'
                          ? 'Model Variant / Component'
                          : category === 'hotels'
                            ? 'Room Type'
                            : 'Market / Variant'}
                      </th>
                      <th scope="col">
                        {category === 'hotels' ? 'Nightly Rate' : 'Price / Estimate'}
                      </th>
                      <th scope="col">Status &amp; Inclusions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.priceBreakdown.rows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="font-semibold">{row.component}</td>
                        <td className="text-blue-600 dark:text-blue-400 font-extrabold whitespace-nowrap">
                          {row.price}
                        </td>
                        <td className="text-xs text-slate-600 dark:text-slate-400">
                          {row.scope || 'Verified Retail Rate'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

        {/* Mobile Phones: PTA Customs Approval Breakdown */}
        {category === 'mobile-phones' && data.ptaBreakdown && (
          <PtaBreakdownSection
            heading={data.ptaBreakdown.heading}
            rows={data.ptaBreakdown.rows}
          />
        )}

        {/* Solar Power: Interactive Solar Array Sizing Calculator */}
        {category === 'solar-power' && <SolarArrayCalculator />}

        {/* Water Pumps: Interactive Dynamic Head Sizing Calculator */}
        {category === 'water-pumps' && <PumpDynamicHeadCalculator />}

        {/* Technical Specifications Section */}
        {data.specGroups && data.specGroups.length > 0 && (
          <section id="specifications" className="article-section">
            <div className="flex items-center gap-2 mb-4">
              <Layers className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
                {category === 'hotels'
                  ? 'Property Specifications & Facilities'
                  : category === 'names'
                    ? 'Linguistic Details & Islamic Context'
                    : 'Technical Specifications'}
              </h2>
            </div>

            <div className="space-y-6">
              {data.specGroups.map((group, gIdx) => (
                <div
                  key={gIdx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs"
                >
                  <div
                    className={
                      category === 'mobile-phones' || category === 'laptops'
                        ? 'bg-gradient-to-r from-blue-700 to-blue-900 px-4 py-3 font-bold text-xs sm:text-sm uppercase tracking-wide text-white'
                        : 'bg-slate-50 dark:bg-slate-800/60 px-4 py-3 border-b border-slate-200 dark:border-slate-800 font-bold text-sm text-slate-800 dark:text-slate-200'
                    }
                  >
                    {group.title}
                  </div>
                  <table className="w-full text-xs sm:text-sm divide-y divide-slate-100 dark:divide-slate-800">
                    <tbody>
                      {group.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className={
                            category === 'mobile-phones' || category === 'laptops'
                              ? 'odd:bg-white even:bg-slate-50 dark:odd:bg-slate-900 dark:even:bg-slate-800/40'
                              : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors'
                          }
                        >
                          <th className="w-2/5 sm:w-1/3 py-2.5 px-4 text-left font-medium text-slate-500 dark:text-slate-400 align-top">
                            {row.label}
                          </th>
                          <td className="w-3/5 sm:w-2/3 py-2.5 px-4 text-slate-800 dark:text-slate-200 font-medium align-top">
                            {row.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Baby Names Field Notes / Stories */}
        {category === 'names' && data.namesData?.fieldNotes && (
          <section id="field-notes" className="article-section">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
                A Name with a Story
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.namesData.fieldNotes.map((note, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 ${
                    idx === 0 ? 'sm:col-span-2 bg-blue-50/30 dark:bg-blue-950/20' : ''
                  }`}
                >
                  <span className="text-[10px] uppercase font-bold tracking-wider text-blue-600 dark:text-blue-400 block mb-1">
                    {note.index}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                    {note.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed m-0">
                    {note.body}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* In-depth guide: short SEO sections, deliberately placed AFTER the specs and price tables */}
        {data.editorialSections && data.editorialSections.length > 0 && (
          <section id="editorial" className="article-section">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white mb-3">
              {data.editorialTitle || 'In-Depth Guide'}
            </h2>
            <div className="space-y-4">
              {data.editorialSections.map((sec, idx) =>
                sec.level === 'h2' ? (
                  <div key={idx}>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{sec.heading}</h3>
                    <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 m-0">
                      <BoldText text={sec.text} bold={sec.bold} />
                    </p>
                  </div>
                ) : (
                  <div key={idx} className="pl-3 border-l-2 border-blue-200 dark:border-blue-900">
                    <h4 className="text-base font-semibold text-slate-900 dark:text-white mb-1">{sec.heading}</h4>
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 m-0">
                      <BoldText text={sec.text} bold={sec.bold} />
                    </p>
                  </div>
                )
              )}
            </div>
          </section>
        )}

        {/* Pros & Cons Section (Suppressed for Celebrities & Restaurants) */}
        {category !== 'celebrities' &&
          category !== 'restaurants' &&
          data.prosCons && (
            <ProsConsSection
              prosTitle={data.prosCons.prosTitle}
              consTitle={data.prosCons.consTitle}
              pros={data.prosCons.pros}
              cons={data.prosCons.cons}
            />
          )}

        {/* Frequently Asked Questions Section (Suppressed for Celebrities & Restaurants) */}
        {category !== 'celebrities' &&
          category !== 'restaurants' &&
          data.faqs &&
          data.faqs.length > 0 && <NativeFaqSection faqs={data.faqs} />}
      </article>
    </div>
  )
}
