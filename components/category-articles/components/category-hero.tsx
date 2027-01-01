import React from 'react'
import { Calendar, Smartphone, Cpu, MemoryStick, HardDrive, BatteryFull, Camera, Zap, Monitor } from 'lucide-react'
import { ProductCategory } from '@/lib/ai/specs-builder'

function factIcon(label: string) {
  const l = label.toLowerCase()
  const cls = 'h-5 w-5'
  let icon: React.ReactNode = null
  if (l.includes('launch')) icon = <Calendar className={cls} />
  else if (l.includes('display') || l.includes('screen')) icon = <Smartphone className={cls} />
  else if (l.includes('process') || l.includes('chip')) icon = <Cpu className={cls} />
  else if (l === 'ram') icon = <MemoryStick className={cls} />
  else if (l.includes('storage')) icon = <HardDrive className={cls} />
  else if (l.includes('battery')) icon = <BatteryFull className={cls} />
  else if (l.includes('camera')) icon = <Camera className={cls} />
  else if (l.includes('graphic')) icon = <Monitor className={cls} />
  else if (l.includes('charg')) icon = <Zap className={cls} />
  return icon ? <i className="fact-icon">{icon}</i> : null
}

interface CategoryHeroProps {
  title: string
  category: ProductCategory
  country: string
  currency: string
  imageUrl?: string | null
  imageAlt?: string
  imageWide?: boolean
  headlinePrice?: string
  priceLabel?: string
  /** no shop price for this country: the text is shown plainly, without a badge */
  priceMissing?: boolean
  isEstimated?: boolean
  isVerified?: boolean
  facts: Array<{ label: string; value: string }>
  actionLinks?: Array<{ href: string; label: string; primary?: boolean }>
}

export function CategoryHero({
  title,
  category,
  country,
  currency,
  imageUrl,
  imageAlt,
  imageWide = false,
  headlinePrice,
  priceLabel = 'Official Price in ' + country,
  priceMissing = false,
  isEstimated = false,
  isVerified = true,
  facts = [],
  actionLinks = [],
}: CategoryHeroProps) {
  // 1. Celebrity Net Worth: STRICTLY NO TOP IMAGE
  if (category === 'celebrities') {
    return (
      <section className="cat-article">
        <div className="hero-panoramic p-6 sm:p-8">
          <div className="hero-copy max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-2">
              Financial Intelligence &amp; Net Worth Dossier
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
              {title}
            </h1>

            {headlinePrice && (
              <div className="price-panel">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {priceLabel || 'Estimated Personal Net Worth'}
                </span>
                <strong className={priceMissing ? 'block text-xl font-bold text-slate-600 dark:text-slate-300' : 'price-number'}>{headlinePrice}</strong>
                <span className="inline-flex items-center ml-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                  {isVerified ? 'Verified Valuation' : 'Estimated Valuation'}
                </span>
              </div>
            )}

            {facts.length > 0 && (
              <div className="facts-grid">
                {facts.map((f, idx) => (
                  <div key={idx} className="fact-card">
                    {factIcon(f.label)}
                    <span>{f.label}</span>
                    <b>{f.value}</b>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-3 mt-6">
              {!priceMissing && (
              <a
                href="#worldwide"
                className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition"
              >
                View Wealth Breakdown
              </a>
              )}
              <a
                href="#specifications"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-slate-50 transition"
              >
                Profile &amp; Career Details
              </a>
            </div>
          </div>
        </div>
      </section>
    )
  }

  // 2. Devices (Mobiles, Laptops, Batteries): Contain Fit Hero Grid
  const isContainedImage =
    category === 'mobile-phones' ||
    category === 'laptops' ||
    category === 'batteries'

  const defaultPlaceholderImg =
    category === 'mobile-phones'
      ? '/assets/phone.png'
      : category === 'laptops'
        ? '/assets/laptop.png'
        : category === 'batteries'
          ? '/assets/battery.png'
          : category === 'cars'
            ? '/assets/car.png'
            : category === 'bikes'
              ? '/assets/bike.png'
              : category === 'restaurants'
                ? '/assets/food.png'
                : category === 'hotels'
                  ? '/assets/hotel.png'
                  : category === 'solar-power'
                    ? '/assets/solar.png'
                    : category === 'water-pumps'
                      ? '/assets/pump.png'
                      : '/assets/phone.png'

  const finalImg = imageUrl || defaultPlaceholderImg

  if (isContainedImage) {
    return (
      <section className="cat-article">
        <div className="hero-grid">
          {/* Contained Image Figure */}
          <figure className={`contained-art${imageWide ? ' wide' : ''}`}>
            <img
              src={finalImg}
              alt={imageAlt || title}
              width={500}
              height={500}
              className="object-contain"
              loading="eager"
            />
          </figure>

          {/* Hero Copy */}
          <div className="hero-copy flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-2">
              {category === 'mobile-phones'
                ? 'Smartphone Specs & Retail Rates'
                : category === 'laptops'
                  ? 'Laptop Specifications & Price'
                  : 'Deep Cycle Energy Storage'}
            </p>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
              {category === 'mobile-phones'
                ? `${title} Price in ${country}`
                : title}
            </h1>

            {headlinePrice && (
              <div className="price-panel">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {priceLabel}
                </span>
                <strong className={priceMissing ? 'block text-xl font-bold text-slate-600 dark:text-slate-300' : 'price-number'}>{headlinePrice}</strong>
                {!priceMissing && (
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
                    isVerified
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                  }`}
                >
                  {isVerified ? '✓ Shop price' : 'Estimated'}
                </span>
                )}
              </div>
            )}

            {facts.length > 0 && (
              <div className="facts-grid device-facts">
                {facts.map((f, idx) => (
                  <div key={idx} className="fact-card">
                    {factIcon(f.label)}
                    <span>{f.label}</span>
                    <b>{f.value}</b>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2.5 mt-5">
              {!priceMissing && (
              <a
                href="#worldwide"
                className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition"
              >
                View Prices
              </a>
              )}
              <a
                href="#specifications"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-slate-50 transition"
              >
                Full Specifications
              </a>
              <a
                href={`/compare?p1=${encodeURIComponent(title.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}`}
                className="inline-flex items-center justify-center rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/30 px-4 py-2 text-xs font-bold text-blue-600 dark:text-blue-400 transition"
              >
                ⚡ Compare Model
              </a>
            </div>
          </div>
        </div>
      </section>
    )
  }

  // 3. Panoramic Hero (Cars, Bikes, Restaurants, Hotels, Solar, Pumps)
  return (
    <section className="cat-article">
      <div className="hero-panoramic">
        <figure className="m-0 border-b border-slate-200 dark:border-slate-800">
          <img
            src={finalImg}
            alt={imageAlt || title}
            className="panoramic-img"
            loading="eager"
          />
        </figure>

        <div className="p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-2">
            {category === 'restaurants'
              ? 'Restaurant & Dining Guide'
              : category === 'hotels'
                ? 'Hotel Tariff & Reservation Guide'
                : category === 'cars'
                  ? 'Automobile On-Road Price & Specs'
                  : category === 'bikes'
                    ? 'Motorcycle Specs & Ownership Guide'
                    : category === 'solar-power'
                      ? 'Solar Energy Equipment & Rates'
                      : category === 'water-pumps'
                        ? 'Industrial Pump Technical Specs'
                        : 'Specifications & Price'}
          </p>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
            {title}
          </h1>

          {headlinePrice && (
            <div className="price-panel max-w-xl">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {priceLabel}
              </span>
              <strong className={priceMissing ? 'block text-xl font-bold text-slate-600 dark:text-slate-300' : 'price-number'}>{headlinePrice}</strong>
              {!priceMissing && (
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
                  isVerified
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                }`}
              >
                {isVerified ? '✓ Verified' : 'Estimated'}
              </span>
              )}
            </div>
          )}

          {facts.length > 0 && (
            <div className="facts-grid max-w-2xl">
              {facts.map((f, idx) => (
                <div key={idx} className="fact-card">
                  {factIcon(f.label)}
                  <span>{f.label}</span>
                  <b>{f.value}</b>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 mt-5">
            {!priceMissing && (
            <a
              href="#worldwide"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition"
            >
              {category === 'restaurants' ? 'View Menu Prices' : 'View Rates'}
            </a>
            )}
            <a
              href="#specifications"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-slate-50 transition"
            >
              {category === 'restaurants' ? 'Restaurant Details' : 'Specifications'}
            </a>
            {!['restaurants', 'hotels', 'celebrities', 'names'].includes(category) && (
              <a
                href={`/compare?p1=${encodeURIComponent(title.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}`}
                className="inline-flex items-center justify-center rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/30 px-4 py-2 text-xs font-bold text-blue-600 dark:text-blue-400 transition"
              >
                ⚡ Compare
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
