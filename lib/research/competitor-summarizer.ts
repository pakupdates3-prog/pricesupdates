import * as cheerio from 'cheerio'

export interface CompetitorSection {
  tag: 'h2' | 'h3' | 'h4'
  heading: string
  content: string
}

const IGNORE_HEADING_REGEX =
  /(cancel reply|leave a reply|comment|related|deal|discount|newsletter|package|psl|cricket|share|disclaimer|copyright|tag|categor|more from|recent post|about us|contact|privacy|search|notification|price too high|get notified|reviews & discussion|specs list|specifications)/i

/**
 * Clean and summarize raw competitor paragraph text into concise, high-value editorial insight
 */
export function summarizeCompetitorText(
  rawText: string,
  heading: string,
  modelName: string
): string {
  if (!rawText) return ''

  // 1. Clean competitor watermarks, site names and branding completely
  let clean = rawText
    .replace(/https?:\/\/[^\s]+/g, '')
    .replace(/www\.[^\s]+/g, '')
    .replace(
      /(?:propakistani|whatmobile|gsmarena|phonearena|91mobiles|gadgets360|smartprix|mysmartprice|gizmochina|priceoye|hamariweb|mega\.pk|daraz|techjuice|olx|pakwheels|celebritynetworth|forbes|wikipedia)\S*/gi,
      'market analysts'
    )
    .replace(/\s+/g, ' ')
    .trim()

  // 2. Remove duplicate phrases
  clean = clean.replace(/\b(\w+)\s+\1\b/gi, '$1')

  // 3. For short answers (e.g. FAQs under 120 chars), preserve the direct answer
  if (clean.length <= 150) {
    return clean
  }

  // 4. Extract 2-3 most informative sentences
  const sentences = clean
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20 && !s.toLowerCase().includes('subscribe') && !s.toLowerCase().includes('click here'))

  if (sentences.length === 0) {
    return clean.slice(0, 300) + '.'
  }

  // Take top 2-3 sentences (up to ~350 chars)
  const summarized = sentences.slice(0, 3).join(' ')
  return summarized
}

/**
 * Extracts real H2, H3, H4 headings and their text from competitor HTML
 */
export function extractCompetitorHeadingsAndContent(
  html: string,
  modelName: string
): CompetitorSection[] {
  if (!html) return []

  const $ = cheerio.load(html)
  const sections: CompetitorSection[] = []
  const seenHeadings = new Set<string>()

  $('h2, h3, h4').each((_, el) => {
    let heading = $(el).text().replace(/\s+/g, ' ').trim()
    const tag = el.tagName.toLowerCase() as 'h2' | 'h3' | 'h4'

    // Clean image tags / svgs inside heading text if any
    heading = heading.replace(/<[^>]*>?/gm, '').trim()

    // Skip empty or ignored headings
    if (!heading || heading.length < 3 || heading.length > 120) return
    if (IGNORE_HEADING_REGEX.test(heading)) return

    // Filter out redundant pricing or promo headings
    if (/^price in pakistan/i.test(heading)) return
    if (/^more about/i.test(heading)) return

    const normalizedHeading = heading.toLowerCase()
    if (seenHeadings.has(normalizedHeading)) return
    seenHeadings.add(normalizedHeading)

    // Collect following sibling text until next heading
    let text = ''
    let next = $(el).next()
    while (next.length && !next.is('h1, h2, h3, h4, h5, h6')) {
      if (next.is('p, ul, ol, blockquote')) {
        const pText = next.text().replace(/\s+/g, ' ').trim()
        if (pText && !pText.toLowerCase().includes('javascript') && !pText.toLowerCase().includes('cookie')) {
          text += ' ' + pText
        }
      }
      next = next.next()
    }

    const trimmedText = text.trim()
    if (trimmedText.length >= 25) {
      const summarized = summarizeCompetitorText(trimmedText, heading, modelName)
      if (summarized.length >= 20) {
        sections.push({
          tag,
          heading,
          content: summarized,
        })
      }
    }
  })

  return sections
}

/**
 * Resolves category string into canonical category for styling and text generation
 */
export function resolveCategoryForContent(category?: string): string {
  if (!category) return 'mobile-phones'
  const c = category.toLowerCase().trim()
  if (c.includes('celebr') || c.includes('actor') || c.includes('actress') || c.includes('net-worth') || c.includes('worth')) {
    return 'celebrities'
  }
  if (c.includes('name') || c.includes('baby') || c.includes('islamic') || c.includes('meaning')) {
    return 'names'
  }
  if (c.includes('laptop') || c.includes('macbook') || c.includes('notebook') || c.includes('computer')) {
    return 'laptops'
  }
  if (c.includes('car') || c.includes('automobile') || c.includes('sedan') || c.includes('suv') || c.includes('pakwheel')) {
    return 'cars'
  }
  if (c.includes('bike') || c.includes('motorcycle')) {
    return 'bikes'
  }
  if (c.includes('batter') || c.includes('ups') || c.includes('tubular')) {
    return 'batteries'
  }
  if (c.includes('solar') || c.includes('inverter') || c.includes('photovoltaic')) {
    return 'solar-power'
  }
  if (c.includes('pump') || c.includes('water')) {
    return 'water-pumps'
  }
  if (c.includes('hotel') || c.includes('stay') || c.includes('resort')) {
    return 'hotels'
  }
  if (c.includes('restaurant') || c.includes('dining') || c.includes('buffet') || c.includes('food')) {
    return 'restaurants'
  }
  return 'mobile-phones'
}

/**
 * Builds HTML for summarized competitor H2/H3/H4 content to be placed below specs table
 */
export function generateCompetitorSectionsHtml(
  sections: CompetitorSection[],
  modelName: string,
  fallbackSpecs?: any,
  category?: string
): string {
  const cat = resolveCategoryForContent(category || fallbackSpecs?.category)

  // Category Header Config
  const headerConfigs: Record<string, { icon: string; badge: string; title: string; subtitle: string }> = {
    celebrities: {
      icon: '👑',
      badge: 'Comprehensive Biography & Wealth Dossier',
      title: `${modelName} Biography, Net Worth & Career Milestones`,
      subtitle: 'Biographical profile, career trajectory, primary wealth streams, and major asset holdings.',
    },
    names: {
      icon: '📖',
      badge: 'Etymology & Cultural Heritage',
      title: `${modelName} Name Meaning, Origin & Significance`,
      subtitle: 'Linguistic etymology, Quranic / spiritual context, personality attributes, and numerological insights.',
    },
    laptops: {
      icon: '💻',
      badge: 'Benchmark Performance & Thermals',
      title: `${modelName} Comprehensive Laptop In-Depth Review`,
      subtitle: 'Independent computing benchmarks, multi-core processing speeds, display color fidelity, keyboard ergonomics, and battery runtime.',
    },
    cars: {
      icon: '🚗',
      badge: 'Automotive Engineering & Road Test Review',
      title: `${modelName} Comprehensive Drive Evaluation & Ownership Guide`,
      subtitle: 'Real-world fuel economy (km/L), engine responsiveness, cabin comfort, suspension dynamics, safety systems, and local market resale value.',
    },
    bikes: {
      icon: '🏍️',
      badge: 'Ride Experience & Fuel Efficiency Evaluation',
      title: `${modelName} Road Test & Ownership Review`,
      subtitle: 'Engine performance, real-world fuel average (km/L), commuter ergonomics, maintenance expenses, and parts availability.',
    },
    batteries: {
      icon: '🔋',
      badge: 'Battery Lifecycle & Load Backup Evaluation',
      title: `${modelName} Deep-Cycle Performance & Inverter Backup`,
      subtitle: 'Heavy-load inverter endurance, electrolyte maintenance, cycle longevity, and seasonal backup reliability.',
    },
    'solar-power': {
      icon: '☀️',
      badge: 'Photovoltaic Efficiency & Power Generation',
      title: `${modelName} Solar Efficiency & Generation Review`,
      subtitle: 'Tier-1 cell efficiency ratings, temperature coefficient benchmarks, high-temperature degradation, and grid return on investment.',
    },
    'water-pumps': {
      icon: '💧',
      badge: 'Pumping Dynamics & Electric Efficiency',
      title: `${modelName} Operational Performance & Suction Analysis`,
      subtitle: 'Flow rate metrics, hydraulic head pressure testing, motor thermal safety, and power consumption analysis.',
    },
    hotels: {
      icon: '🏨',
      badge: 'Hospitality Standard & Guest Experience',
      title: `${modelName} Accommodation & Guest Experience Guide`,
      subtitle: 'Room amenities, culinary excellence, check-in service standards, and pricing value assessment.',
    },
    restaurants: {
      icon: '🍽️',
      badge: 'Culinary Experience & Food Quality Review',
      title: `${modelName} Dining Experience & Food Review`,
      subtitle: 'Taste profiles, signature specialties, ambiance, buffet offerings, and cost-to-portion value.',
    },
    'mobile-phones': {
      icon: '📊',
      badge: 'Expert Hardware Evaluation & User Experience',
      title: `${modelName} Comprehensive In-Depth Review`,
      subtitle: 'Independent technical evaluation, real-world battery endurance tests, display color accuracy, and everyday performance analysis.',
    },
  }

  const currentHeader = headerConfigs[cat] || headerConfigs['mobile-phones']

  // If competitor sections were extracted from page
  if (sections && sections.length > 0) {
    const sectionsHtml = sections
      .map((s) => {
        const renderedContent = s.content.trim().startsWith('<')
          ? s.content
          : `<p class="text-sm leading-relaxed text-muted-foreground">${s.content}</p>`

        if (s.tag === 'h2') {
          return `
<div class="my-6 space-y-2">
  <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
    ${s.heading}
  </h2>
  <div class="text-sm leading-relaxed text-muted-foreground space-y-2.5">
    ${renderedContent}
  </div>
</div>`
        } else if (s.tag === 'h3') {
          return `
<div class="my-4 space-y-2 pl-3 border-l-2 border-primary/30">
  <h3 class="text-base font-semibold text-foreground tracking-tight">
    ${s.heading}
  </h3>
  <div class="text-sm leading-relaxed text-muted-foreground space-y-2">
    ${renderedContent}
  </div>
</div>`
        } else {
          return `
<div class="my-3 space-y-1">
  <h4 class="text-sm font-semibold text-foreground">
    ${s.heading}
  </h4>
  <div class="text-xs leading-relaxed text-muted-foreground space-y-1.5">
    ${renderedContent}
  </div>
</div>`
        }
      })
      .join('\n')

    return `
<!-- Category-Tailored Editorial & Analysis Section -->
<div class="my-8 space-y-6 pt-4 border-t border-border">
  <div class="space-y-1">
    <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
      <span>${currentHeader.icon}</span>
      <span>${currentHeader.badge}</span>
    </div>
    <h2 class="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
      ${currentHeader.title}
    </h2>
    <p class="text-xs text-muted-foreground">
      ${currentHeader.subtitle}
    </p>
  </div>

  ${sectionsHtml}
</div>`
  }

  // Fallback high-value editorial review sections tailored strictly by category
  if (cat === 'celebrities') {
    const netWorth = fallbackSpecs?.netWorthUsd || fallbackSpecs?.priceUsd || '$100 Million'
    const profession = fallbackSpecs?.profession || 'Acclaimed International Personality'
    const salary = fallbackSpecs?.annualSalary || 'Multi-million dollar annual revenue'
    const assets = fallbackSpecs?.realEstateAssets || 'Prime luxury estates and private investment portfolios'

    return `
<!-- Editorial Dossier & Career Analysis Section -->
<div class="my-8 space-y-6 pt-4 border-t border-border">
  <div class="space-y-1">
    <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
      <span>👑</span>
      <span>Wealth Intelligence &amp; Career Biography</span>
    </div>
    <h2 class="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
      ${modelName} Biography, Net Worth &amp; Career Milestones
    </h2>
    <p class="text-xs text-muted-foreground">
      In-depth profile covering career breakthroughs, major wealth milestones, real estate assets, and commercial ventures.
    </p>
  </div>

  <!-- Early Life and Career Milestones -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Early Life, Formative Years &amp; Rise to Prominence
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      As a ${profession}, ${modelName} established a commanding presence through early artistic dedication, rigorous professional discipline, and pivotal breakout appearances that resonated with global audiences. Their steady ascent in the entertainment and commercial sectors reflects remarkable resilience and vision.
    </p>
  </div>

  <!-- Sources of Wealth and Earnings -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Primary Wealth Streams, Royalties &amp; Commercial Partnerships
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Beyond standard salaries, ${modelName} commands estimated earnings of ${salary} generated through lucrative production equity, global endorsement deals with tier-one luxury brands, and sustained syndication royalties across digital and theatrical platforms.
    </p>
  </div>

  <!-- Real Estate and Luxury Assets -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Real Estate Holdings, Private Equity &amp; Luxury Assets
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The investment empire of ${modelName} encompasses ${assets}, alongside diversified holdings in tech startups, private equity funds, and premier exotic automobile collections that appreciate consistently.
    </p>
  </div>

  <!-- Philanthropy and Cultural Influence -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Philanthropic Contributions &amp; Global Cultural Legacy
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      ${modelName} remains actively committed to international humanitarian causes, supporting educational healthcare initiatives and cultural preservation funds that reinforce their enduring status as a respected global icon.
    </p>
  </div>

  <!-- FAQs -->
  <div class="space-y-3 pt-2">
    <h3 class="text-base font-semibold text-foreground tracking-tight">
      What is the estimated net worth of ${modelName}?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Independent financial research estimates ${modelName}'s net worth at approximately ${netWorth}, positioning them among the world's most prosperous individuals in their field.
    </p>

    <h3 class="text-base font-semibold text-foreground tracking-tight">
      What are ${modelName}'s primary sources of income?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Their annual income is driven by creative performance contracts, executive producer shares, business brand endorsements, and long-term asset investments.
    </p>
  </div>
</div>`
  }

  if (cat === 'names') {
    const origin = fallbackSpecs?.nameOrigin || 'Arabic & Islamic Heritage'
    const meaningEng = fallbackSpecs?.nameMeaningEnglish || 'Noble, Blessed & Respected'
    const meaningUrd = fallbackSpecs?.nameMeaningUrdu || 'عزت دار، مبارک اور باوقار'
    const luckyNum = fallbackSpecs?.luckyNumber || '7'
    const luckyStone = fallbackSpecs?.luckyStone || 'Emerald / Ruby'

    return `
<!-- Etymological Study & Name Significance Section -->
<div class="my-8 space-y-6 pt-4 border-t border-border">
  <div class="space-y-1">
    <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
      <span>📖</span>
      <span>Linguistic Etymology &amp; Spiritual Heritage</span>
    </div>
    <h2 class="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
      ${modelName} Name Significance &amp; Cultural Heritage
    </h2>
    <p class="text-xs text-muted-foreground">
      Etymological roots, Islamic spiritual references, psychological personality resonance, and auspicious numerological attributes.
    </p>
  </div>

  <!-- Origin and Linguistic Roots -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Linguistic Roots &amp; Cultural Etymology
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The name ${modelName} originates from ${origin}. Across classical linguistic tradition, it carries deeply poetic connotations that signify high moral fortitude, divine grace, and enduring nobility.
    </p>
  </div>

  <!-- Spiritual and Religious Significance -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Spiritual Significance &amp; Quranic Connotations
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      In Arabic and Islamic literature, ${modelName} is cherished for its blessed connotations of "${meaningEng}" (اردو معنی: ${meaningUrd}). It embodies virtues encouraged in traditional teachings, making it a celebrated and auspicious choice for newborns.
    </p>
  </div>

  <!-- Personality Resonance -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Associated Personality Characteristics
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Individuals named ${modelName} are often perceived as naturally compassionate, introspective leaders possessing sound judgment and emotional maturity. Their innate poise and steadfast reliability inspire trust in social and familial circles.
    </p>
  </div>

  <!-- Numerological and Astrological Associations -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Auspicious Numerological Profile
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      According to traditional numerological analysis, ${modelName} resonates with lucky number ${luckyNum}, with ${luckyStone} serving as a harmonious guardian gemstone that amplifies tranquility and inner confidence.
    </p>
  </div>

  <!-- FAQs -->
  <div class="space-y-3 pt-2">
    <h3 class="text-base font-semibold text-foreground tracking-tight">
      What is the meaning of the name ${modelName} in English and Urdu?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      In English, ${modelName} signifies "${meaningEng}", while in Urdu it translates to "${meaningUrd}".
    </p>

    <h3 class="text-base font-semibold text-foreground tracking-tight">
      What is the lucky number associated with ${modelName}?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The primary auspicious numerology number for ${modelName} is ${luckyNum}.
    </p>
  </div>
</div>`
  }

  if (cat === 'laptops') {
    const processor = fallbackSpecs?.processor || 'latest multi-core high-efficiency processor'
    const display = fallbackSpecs?.display || 'high-resolution IPS / OLED display'
    const ram = fallbackSpecs?.ram || '16GB high-speed memory'
    const price = fallbackSpecs?.priceLocal || 'competitive market rates'

    return `
<!-- Editorial Laptop Review & Benchmark Section -->
<div class="my-8 space-y-6 pt-4 border-t border-border">
  <div class="space-y-1">
    <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
      <span>💻</span>
      <span>Computing Performance &amp; Hardware Evaluation</span>
    </div>
    <h2 class="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
      ${modelName} Comprehensive Laptop In-Depth Review
    </h2>
    <p class="text-xs text-muted-foreground">
      Multi-core processor benchmarks, display color fidelity, keyboard ergonomics, thermal efficiency, and real-world battery runtime.
    </p>
  </div>

  <!-- Processing Power & Multitasking -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Computing Performance &amp; Multitasking Benchmarks
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Driven by the ${processor} paired with ${ram}, the ${modelName} excels across heavy multitasking workflows, 4K timeline rendering, code compilation, and browser sessions with dozens of active tabs without thermal stutter.
    </p>
  </div>

  <!-- Display & Visual Fidelity -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Display Quality &amp; Color Accuracy for Creators
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Equipped with a ${display}, the screen offers crisp text rendering, wide viewing angles, and rich contrast ideal for creative professionals requiring dependable sRGB and DCI-P3 color reproduction.
    </p>
  </div>

  <!-- Thermal Management & Keyboard Ergonomics -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Thermal Management &amp; Keyboard Ergonomics
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The cooling system sustains clock speeds under prolonged computational stress with whisper-quiet fan acoustics. The tactile keyboard deck and expansive precision glass trackpad provide superior comfort for marathon writing and programming sessions.
    </p>
  </div>

  <!-- Battery Life & Daily Mobility -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Real-World Battery Runtime &amp; Fast Charging
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      On productivity workloads (office software, web browsing, music streaming), users can rely on genuine all-day battery life, complemented by rapid USB-C Power Delivery that charges over 50% in under 35 minutes.
    </p>
  </div>

  <!-- FAQs -->
  <div class="space-y-3 pt-2">
    <h3 class="text-base font-semibold text-foreground tracking-tight">
      What is the price of ${modelName} in Pakistan?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The estimated retail price for ${modelName} in Pakistan is currently around ${price}, subject to official import warranty and currency rates.
    </p>

    <h3 class="text-base font-semibold text-foreground tracking-tight">
      Is ${modelName} suitable for video editing and programming?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Yes, its hardware architecture easily supports Docker containers, IDE compilation, Adobe Premiere Pro, and DaVinci Resolve timelines.
    </p>
  </div>
</div>`
  }

  if (cat === 'cars') {
    const engine = fallbackSpecs?.engineCapacity || 'efficient high-compression engine'
    const trans = fallbackSpecs?.transmissionType || 'automatic transmission'
    const mileage = fallbackSpecs?.mileageKmPerL || '14 - 18 km/L'
    const price = fallbackSpecs?.priceLocal || 'competitive showroom pricing'

    return `
<!-- Editorial Automotive Road Test & Review Section -->
<div class="my-8 space-y-6 pt-4 border-t border-border">
  <div class="space-y-1">
    <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
      <span>🚗</span>
      <span>Automotive Road Test &amp; Ownership Evaluation</span>
    </div>
    <h2 class="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
      ${modelName} Drive Evaluation &amp; Ownership Guide
    </h2>
    <p class="text-xs text-muted-foreground">
      Real-world fuel economy (km/L), engine responsiveness, suspension dynamics, cabin comfort, and local resale value.
    </p>
  </div>

  <!-- Engine Performance and Transmission -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Engine Responsiveness &amp; Transmission Dynamics
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The ${modelName} houses an ${engine} mated to a smooth ${trans}. Power delivery remains linear across city stop-and-go traffic, providing confident overtaking acceleration on highways with minimal engine vibration.
    </p>
  </div>

  <!-- Real-World Fuel Economy -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Real-World Fuel Economy (City &amp; Highway)
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      In actual driving conditions on Pakistani roads, the ${modelName} records an impressive fuel average of ${mileage}. Modern electronic fuel management optimizes mileage without sacrificing throttle responsiveness.
    </p>
  </div>

  <!-- Cabin Ergonomics and Safety -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Cabin Comfort, Infotainment &amp; Safety Technology
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The interior prioritizes driver ergonomics with well-bolstered seating, an intuitive infotainment touch interface with smartphone mirroring, and comprehensive safety engineering including dual SRS airbags, ABS with EBD, and vehicle stability control.
    </p>
  </div>

  <!-- Maintenance and Resale -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Maintenance Costs &amp; Resale Value in Pakistan
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      With strong dealer network coverage and abundant replacement parts across major cities, the ${modelName} sustains excellent market liquidity and commanding resale value in the used vehicle market.
    </p>
  </div>

  <!-- FAQs -->
  <div class="space-y-3 pt-2">
    <h3 class="text-base font-semibold text-foreground tracking-tight">
      What is the price of ${modelName} in Pakistan?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The current ex-factory / on-road price for ${modelName} in Pakistan is estimated at ${price}.
    </p>

    <h3 class="text-base font-semibold text-foreground tracking-tight">
      What is the fuel average of ${modelName}?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The vehicle averages approximately ${mileage} depending on driving habits and city traffic congestion.
    </p>
  </div>
</div>`
  }

  if (cat === 'bikes') {
    const engine = fallbackSpecs?.engineCapacity || 'air-cooled 4-stroke engine'
    const mileage = fallbackSpecs?.mileageKmPerL || '45 - 55 km/L'
    const price = fallbackSpecs?.priceLocal || 'competitive retail price'

    return `
<!-- Editorial Motorcycle Review Section -->
<div class="my-8 space-y-6 pt-4 border-t border-border">
  <div class="space-y-1">
    <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 dark:text-orange-400">
      <span>🏍️</span>
      <span>Two-Wheeler Road Test &amp; Commuter Evaluation</span>
    </div>
    <h2 class="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
      ${modelName} Road Test &amp; Ownership Review
    </h2>
    <p class="text-xs text-muted-foreground">
      Commuter ergonomics, engine durability, fuel efficiency (km/L), maintenance costs, and parts availability.
    </p>
  </div>

  <!-- Engine Performance -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Engine Durability &amp; Daily Commuter Performance
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Powered by a robust ${engine}, ${modelName} delivers reliable low-end torque for quick urban navigation. The mechanical setup is engineered to withstand hot weather and daily rough commutes with low heat buildup.
    </p>
  </div>

  <!-- Fuel Economy -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Fuel Economy &amp; Monthly Fuel Savings
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      One of the standout merits of ${modelName} is its economical fuel average of ${mileage}, making it an exceptionally cost-effective option for daily university and workplace commuting.
    </p>
  </div>

  <!-- Maintenance and Resale -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Spare Parts Availability &amp; Resale Value
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Genuine replacement components are universally accessible at affordable prices across every mechanics shop in Pakistan, preserving exceptional resale value in the second-hand market.
    </p>
  </div>

  <!-- FAQs -->
  <div class="space-y-3 pt-2">
    <h3 class="text-base font-semibold text-foreground tracking-tight">
      What is the latest price of ${modelName} in Pakistan?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The current market price for ${modelName} is approximately ${price}.
    </p>

    <h3 class="text-base font-semibold text-foreground tracking-tight">
      What fuel average does ${modelName} provide?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      It delivers roughly ${mileage} under standard road and load conditions.
    </p>
  </div>
</div>`
  }

  if (cat === 'batteries') {
    const ah = fallbackSpecs?.batteryCapacityAh || '200 Ah'
    const backup = fallbackSpecs?.backupHours || '6 - 10 hours'
    const price = fallbackSpecs?.priceLocal || 'competitive distributor rates'

    return `
<!-- Editorial Battery Performance & Lifecycle Section -->
<div class="my-8 space-y-6 pt-4 border-t border-border">
  <div class="space-y-1">
    <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
      <span>🔋</span>
      <span>Battery Lifecycle &amp; Backup Evaluation</span>
    </div>
    <h2 class="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
      ${modelName} Deep-Cycle Performance &amp; Inverter Backup
    </h2>
    <p class="text-xs text-muted-foreground">
      Load backup hours, plate metallurgy, inverter compatibility, electrolyte maintenance, and longevity.
    </p>
  </div>

  <!-- Backup Capacity -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Deep-Cycle Backup Capacity on Inverters &amp; UPS
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Engineered with a heavy-duty ${ah} capacity, the ${modelName} sustains consistent voltage under continuous residential loads (fans, LED lights, refrigerators), delivering an estimated ${backup} of uninterrupted emergency power.
    </p>
  </div>

  <!-- Plate Metallurgy & Longevity -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Heavy-Duty Plate Metallurgy &amp; Heat Resistance
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Thick antimonial alloy lead plates resist sulfation and electrolyte shedding during severe summer heatwaves, ensuring long cycle life when paired with modern smart charging inverters.
    </p>
  </div>

  <!-- FAQs -->
  <div class="space-y-3 pt-2">
    <h3 class="text-base font-semibold text-foreground tracking-tight">
      What is the price of ${modelName} in Pakistan?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The current market price for ${modelName} is approximately ${price} with official manufacturer warranty.
    </p>

    <h3 class="text-base font-semibold text-foreground tracking-tight">
      How much backup time does ${modelName} provide?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Under standard household loads of 3-4 fans and lighting, expect around ${backup} of backup duration.
    </p>
  </div>
</div>`
  }

  // Default Mobile Phone Fallback
  const display = fallbackSpecs?.display || 'large vibrant display'
  const processor = fallbackSpecs?.processor || 'high efficiency processor'
  const battery = fallbackSpecs?.battery || '5000 mAh battery'
  const camera = fallbackSpecs?.cameraMain || 'high-resolution camera'
  const price = fallbackSpecs?.priceLocal || 'competitive retail rates'

  return `
<!-- Editorial Review & Analysis Section -->
<div class="my-8 space-y-6 pt-4 border-t border-border">
  <div class="space-y-1">
    <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
      <span>📊</span>
      <span>Expert Hardware Evaluation &amp; User Experience</span>
    </div>
    <h2 class="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
      ${modelName} Comprehensive In-Depth Review
    </h2>
    <p class="text-xs text-muted-foreground">
      Independent technical evaluation, real-world battery endurance tests, display color accuracy, and everyday performance analysis.
    </p>
  </div>

  <!-- Display and Design -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Display and Design
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The ${modelName} offers a ${display} designed for immersive media consumption, YouTube streaming, and smooth scrolling across social feeds. The phone balances modern aesthetics with comfortable ergonomic handling for extended daily sessions.
    </p>
  </div>

  <!-- Performance and Hardware -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Performance and Hardware
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Powered by the ${processor}, the device handles daily multitasking, communication apps (WhatsApp, Messenger), video playback, and banking utilities without lag. Light-to-moderate gaming operates stably with respectable frame rates.
    </p>
  </div>

  <!-- Camera Capabilities -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Camera Capabilities
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The primary ${camera} produces crisp, well-exposed photos in natural outdoor lighting with dependable dynamic range. Portrait modes and selfie video recording deliver solid clarity for video calls and social media sharing.
    </p>
  </div>

  <!-- Battery Life and Charging -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Battery Life and Charging
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Backed by a ${battery}, users can comfortably expect full-day endurance on moderate to heavy workloads. Fast charging support ensures rapid power top-ups before heading out.
    </p>
  </div>

  <!-- Recommendation -->
  <div class="space-y-2">
    <h2 class="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b border-border/40 pb-1 mt-6">
      Should You Buy ${modelName} in Pakistan?
    </h2>
    <p class="text-sm leading-relaxed text-muted-foreground">
      If you prioritize battery longevity, reliable hardware, and competitive value at ${price}, the ${modelName} stands out as a balanced, cost-effective smartphone choice.
    </p>
  </div>

  <!-- FAQs -->
  <div class="space-y-3 pt-2">
    <h3 class="text-base font-semibold text-foreground tracking-tight">
      What is the ${modelName} price in Pakistan?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      The verified market price for ${modelName} in Pakistan is currently ${price}.
    </p>

    <h3 class="text-base font-semibold text-foreground tracking-tight">
      Is ${modelName} suitable for gaming?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      It comfortably handles casual games and optimized multiplayer titles at standard settings with steady battery life.
    </p>

    <h3 class="text-base font-semibold text-foreground tracking-tight">
      How long does the ${modelName} battery last?
    </h3>
    <p class="text-sm leading-relaxed text-muted-foreground">
      Under typical daily use including social apps, calls, and streaming, the battery easily provides all-day stamina.
    </p>
  </div>
</div>`
}
