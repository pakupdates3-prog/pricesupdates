/**
 * Prisma seed script — runs via: npx prisma db seed
 * Creates all default data needed to start the CMS.
 */
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

function log(msg: string) {
  console.log(`[seed] ${msg}`)
}

async function main() {
  // 1. Admin user
  log('Creating admin user…')
  const adminEmail    = process.env.ADMIN_EMAIL    ?? 'admin@example.com'
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'Admin@123456'
  const adminName     = process.env.ADMIN_NAME     ?? 'Site Admin'
  const hashedPassword = await bcrypt.hash(adminPassword, 12)

  const admin = await prisma.user.upsert({
    where:  { email: adminEmail },
    update: {},
    create: {
      email:        adminEmail,
      name:         adminName,
      passwordHash: hashedPassword,
      role:         'ADMIN',
      isActive:     true,
    },
  })
  log(`Admin ready → ${admin.email}`)

  // 2. Languages
  log('Seeding languages…')
  const languages = [
    { code: 'en', name: 'English',    nativeName: 'English',    isDefault: true  },
    { code: 'es', name: 'Spanish',    nativeName: 'Español',    isDefault: false },
    { code: 'de', name: 'German',     nativeName: 'Deutsch',    isDefault: false },
    { code: 'fr', name: 'French',     nativeName: 'Français',   isDefault: false },
    { code: 'it', name: 'Italian',    nativeName: 'Italiano',   isDefault: false },
    { code: 'nl', name: 'Dutch',      nativeName: 'Nederlands', isDefault: false },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português',  isDefault: false },
  ]
  for (const l of languages) {
    await prisma.language.upsert({ where: { code: l.code }, update: {}, create: { ...l, isActive: true } })
  }
  log(`${languages.length} languages seeded.`)

  // 3. Currencies
  log('Seeding currencies…')
  const currencies = [
    { code: 'PKR', name: 'Pakistani Rupee',   symbol: '₨',   exchangeRate: 278.50 },
    { code: 'INR', name: 'Indian Rupee',       symbol: '₹',   exchangeRate: 83.10  },
    { code: 'AED', name: 'UAE Dirham',         symbol: 'د.إ', exchangeRate: 3.67   },
    { code: 'USD', name: 'US Dollar',          symbol: '$',   exchangeRate: 1.00   },
    { code: 'GBP', name: 'British Pound',      symbol: '£',   exchangeRate: 0.79   },
    { code: 'EUR', name: 'Euro',               symbol: '€',   exchangeRate: 0.92   },
    { code: 'AUD', name: 'Australian Dollar',  symbol: 'A$',  exchangeRate: 1.53   },
    { code: 'CAD', name: 'Canadian Dollar',    symbol: 'C$',  exchangeRate: 1.36   },
    { code: 'TRY', name: 'Turkish Lira',       symbol: '₺',   exchangeRate: 32.20  },
    { code: 'SAR', name: 'Saudi Riyal',        symbol: '﷼',   exchangeRate: 3.75   },
    { code: 'EGP', name: 'Egyptian Pound',     symbol: 'E£',  exchangeRate: 48.90  },
    { code: 'BDT', name: 'Bangladeshi Taka',   symbol: '৳',   exchangeRate: 110.00 },
    { code: 'LKR', name: 'Sri Lankan Rupee',   symbol: 'Rs',  exchangeRate: 313.00 },
    { code: 'IDR', name: 'Indonesian Rupiah',  symbol: 'Rp',  exchangeRate: 15600  },
    { code: 'MYR', name: 'Malaysian Ringgit',  symbol: 'RM',  exchangeRate: 4.71   },
    { code: 'SGD', name: 'Singapore Dollar',   symbol: 'S$',  exchangeRate: 1.34   },
    { code: 'PHP', name: 'Philippine Peso',    symbol: '₱',   exchangeRate: 56.80  },
    { code: 'THB', name: 'Thai Baht',          symbol: '฿',   exchangeRate: 35.20  },
    { code: 'VND', name: 'Vietnamese Dong',    symbol: '₫',   exchangeRate: 24500  },
    { code: 'BRL', name: 'Brazilian Real',     symbol: 'R$',  exchangeRate: 5.00   },
    { code: 'ARS', name: 'Argentine Peso',     symbol: '$',   exchangeRate: 870.00 },
    { code: 'MXN', name: 'Mexican Peso',       symbol: 'MX$', exchangeRate: 17.15  },
    { code: 'ZAR', name: 'South African Rand', symbol: 'R',   exchangeRate: 18.60  },
    { code: 'NGN', name: 'Nigerian Naira',     symbol: '₦',   exchangeRate: 1550   },
    { code: 'KES', name: 'Kenyan Shilling',    symbol: 'KSh', exchangeRate: 129.00 },
  ]
  for (const c of currencies) {
    await prisma.currency.upsert({ where: { code: c.code }, update: { exchangeRate: c.exchangeRate }, create: { ...c, isActive: true } })
  }
  log(`${currencies.length} currencies seeded.`)

  // 4. Countries
  log('Seeding countries…')
  const countries = [
    { code: 'PK', name: 'Pakistan',     currencyCode: 'PKR', langCode: 'en' },
    { code: 'IN', name: 'India',        currencyCode: 'INR', langCode: 'en' },
    { code: 'AE', name: 'UAE',          currencyCode: 'AED', langCode: 'en' },
    { code: 'US', name: 'USA',          currencyCode: 'USD', langCode: 'en' },
    { code: 'GB', name: 'UK',           currencyCode: 'GBP', langCode: 'en' },
    { code: 'DE', name: 'Germany',      currencyCode: 'EUR', langCode: 'de' },
    { code: 'FR', name: 'France',       currencyCode: 'EUR', langCode: 'fr' },
    { code: 'ES', name: 'Spain',        currencyCode: 'EUR', langCode: 'es' },
    { code: 'IT', name: 'Italy',        currencyCode: 'EUR', langCode: 'it' },
    { code: 'NL', name: 'Netherlands',  currencyCode: 'EUR', langCode: 'nl' },
    { code: 'PT', name: 'Portugal',     currencyCode: 'EUR', langCode: 'pt' },
    { code: 'AU', name: 'Australia',    currencyCode: 'AUD', langCode: 'en' },
    { code: 'CA', name: 'Canada',       currencyCode: 'CAD', langCode: 'en' },
    { code: 'TR', name: 'Turkey',       currencyCode: 'TRY', langCode: 'en' },
    { code: 'SA', name: 'Saudi Arabia', currencyCode: 'SAR', langCode: 'en' },
    { code: 'EG', name: 'Egypt',        currencyCode: 'EGP', langCode: 'en' },
    { code: 'BD', name: 'Bangladesh',   currencyCode: 'BDT', langCode: 'en' },
    { code: 'LK', name: 'Sri Lanka',    currencyCode: 'LKR', langCode: 'en' },
    { code: 'ID', name: 'Indonesia',    currencyCode: 'IDR', langCode: 'en' },
    { code: 'MY', name: 'Malaysia',     currencyCode: 'MYR', langCode: 'en' },
    { code: 'SG', name: 'Singapore',    currencyCode: 'SGD', langCode: 'en' },
    { code: 'PH', name: 'Philippines',  currencyCode: 'PHP', langCode: 'en' },
    { code: 'TH', name: 'Thailand',     currencyCode: 'THB', langCode: 'en' },
    { code: 'VN', name: 'Vietnam',      currencyCode: 'VND', langCode: 'en' },
    { code: 'BR', name: 'Brazil',       currencyCode: 'BRL', langCode: 'pt' },
    { code: 'AR', name: 'Argentina',    currencyCode: 'ARS', langCode: 'es' },
    { code: 'MX', name: 'Mexico',       currencyCode: 'MXN', langCode: 'es' },
    { code: 'ZA', name: 'South Africa', currencyCode: 'ZAR', langCode: 'en' },
    { code: 'NG', name: 'Nigeria',      currencyCode: 'NGN', langCode: 'en' },
    { code: 'KE', name: 'Kenya',        currencyCode: 'KES', langCode: 'en' },
  ]
  for (const c of countries) {
    const currency = await prisma.currency.findUnique({ where: { code: c.currencyCode } })
    const lang     = await prisma.language.findUnique({ where: { code: c.langCode } })
    if (!currency || !lang) continue
    await prisma.country.upsert({
      where:  { code: c.code },
      update: {},
      create: { code: c.code, name: c.name, currencyId: currency.id, defaultLanguageId: lang.id, isActive: true },
    })
  }
  log(`${countries.length} countries seeded.`)

  // 5. Categories
  log('Seeding categories…')
  const categoryTree = [
    { name: 'Electronics', slug: 'electronics', icon: '📱', subs: ['Mobile Phones','Laptops','Tablets','TVs','Monitors','Cameras','Headphones','Earbuds','Smartwatches'] },
    { name: 'Computing',   slug: 'computing',   icon: '💻', subs: ['GPU','CPU','Motherboard','RAM','SSD','HDD','PSU','PC Cases'] },
    { name: 'Appliances',  slug: 'appliances',  icon: '🏠', subs: ['Refrigerator','Washing Machine','Air Conditioner','Microwave','Air Cooler','Water Dispenser'] },
    { name: 'Power',       slug: 'power',       icon: '⚡', subs: ['Generator','Solar Panel','UPS','Inverter','Battery'] },
    { name: 'Automotive',  slug: 'automotive',  icon: '🚗', subs: ['Cars','Bikes','Motorcycles','Tyres','Car Batteries'] },
    { name: 'Gaming',      slug: 'gaming',      icon: '🎮', subs: ['Gaming PC','Gaming Laptop','Gaming Monitor','Console','Controller','Gaming Chair'] },
  ]
  for (const cat of categoryTree) {
    const parent = await prisma.category.upsert({
      where:  { slug: cat.slug },
      update: {},
      create: { name: cat.name, slug: cat.slug, icon: cat.icon, isActive: true },
    })
    for (const subName of cat.subs) {
      const subSlug = subName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
      await prisma.category.upsert({
        where:  { slug: subSlug },
        update: {},
        create: { name: subName, slug: subSlug, parentId: parent.id, isActive: true },
      })
    }
    log(`  ${cat.name} + ${cat.subs.length} subcategories`)
  }

  // 6. Themes
  log('Seeding themes…')
  const themes = [
    { name: 'modern-price-guide', label: 'Modern Price Guide', isActive: true,  config: { primaryColor: '#2563eb', mode: 'light' } },
    { name: 'tech-price',         label: 'Tech Price',         isActive: false, config: { primaryColor: '#7c3aed', mode: 'dark'  } },
    { name: 'comparison',         label: 'Comparison',         isActive: false, config: { primaryColor: '#059669', mode: 'light' } },
    { name: 'magazine',           label: 'Magazine',           isActive: false, config: { primaryColor: '#dc2626', mode: 'light' } },
    { name: 'minimal',            label: 'Minimal',            isActive: false, config: { primaryColor: '#18181b', mode: 'light' } },
    { name: 'premium-dark',       label: 'Premium Dark',       isActive: false, config: { primaryColor: '#f59e0b', mode: 'dark'  } },
  ]
  for (const t of themes) {
    await prisma.themeConfig.upsert({
      where:  { slug: t.name },
      update: { isActive: t.isActive },
      create: { name: t.name, slug: t.name, label: t.label, isActive: t.isActive, config: t.config },
    })
  }
  log(`${themes.length} themes seeded.`)

  // 7. Settings
  log('Seeding settings…')
  const settings = [
    { key: 'site_name',              value: 'Price Intelligence',                  group: 'general'   },
    { key: 'site_tagline',           value: 'Global Product Prices & Reviews',     group: 'general'   },
    { key: 'price_note_text',        value: 'Price Note: Prices may go up or down over time due to market conditions, availability, seller pricing, taxes, and other factors. We make every effort to keep the information updated, but prices may vary from the actual market price. For the most accurate current price, we recommend checking with nearby or authorized sellers before making a purchase.', group: 'pricing' },
    { key: 'price_note_enabled',     value: 'true',  group: 'pricing'   },
    { key: 'fresh_threshold_hours',  value: '24',    group: 'freshness' },
    { key: 'recent_threshold_hours', value: '168',   group: 'freshness' },
    { key: 'aging_threshold_hours',  value: '720',   group: 'freshness' },
    { key: 'research_max_sources',   value: '10',    group: 'research'  },
    { key: 'double_optin_enabled',   value: 'true',  group: 'email'     },
    { key: 'sitemap_enabled',        value: 'true',  group: 'seo'       },
    { key: 'active_theme',           value: 'modern-price-guide', group: 'appearance' },
  ]
  for (const s of settings) {
    await prisma.setting.upsert({ where: { key: s.key }, update: { value: s.value }, create: s })
  }
  log(`${settings.length} settings seeded.`)

  // 8. Ad placements
  log('Seeding ad placements…')
  const adPlacements = [
    { key: 'header-ad',             name: 'Header Ad',              description: 'Above the navigation bar.' },
    { key: 'below-header',          name: 'Below Header',           description: 'Immediately below the header.' },
    { key: 'before-post-content',   name: 'Before Post Content',    description: 'Before article content begins.' },
    { key: 'post-content-start',    name: 'Post Content Start',     description: 'At the very start of post content.' },
    { key: 'within-post-content',   name: 'Within Post Content',    description: 'Mid-way through post content.' },
    { key: 'post-content-end',      name: 'Post Content End',       description: 'At the very end of post content.' },
    { key: 'sidebar-widget',        name: 'Sidebar Widget',         description: 'Inside the main sidebar.' },
    { key: 'homepage-ad',           name: 'Homepage Ad',            description: 'On the homepage only.' },
    { key: 'category-page-ad',      name: 'Category Page Ad',       description: 'On category listing pages.' },
    { key: 'search-results-ad',     name: 'Search Results Ad',      description: 'Within search result pages.' },
    { key: 'footer-ad',             name: 'Footer Ad',              description: 'In the site footer area.' },
    { key: 'mobile-ad',             name: 'Mobile Ad',              description: 'Only on mobile viewports.' },
    { key: 'desktop-ad',            name: 'Desktop Ad',             description: 'Only on desktop viewports.' },
    { key: 'interstitial-popup-ad', name: 'Interstitial Popup Ad',  description: 'Full-screen overlay ad unit.' },
  ]
  for (const ap of adPlacements) {
    await prisma.adPlacement.upsert({ where: { key: ap.key }, update: {}, create: { ...ap, isActive: true } })
  }
  log(`${adPlacements.length} ad placements seeded.`)

  // 9. Widget areas
  log('Seeding widget areas…')
  const widgetAreas = [
    { slug: 'main-sidebar',   label: 'Main Sidebar',    name: 'Main Sidebar'    },
    { slug: 'footer-1',       label: 'Footer Column 1', name: 'Footer Column 1' },
    { slug: 'footer-2',       label: 'Footer Column 2', name: 'Footer Column 2' },
    { slug: 'footer-3',       label: 'Footer Column 3', name: 'Footer Column 3' },
    { slug: 'before-content', label: 'Before Content',  name: 'Before Content'  },
    { slug: 'after-content',  label: 'After Content',   name: 'After Content'   },
  ]
  for (const wa of widgetAreas) {
    await prisma.widgetArea.upsert({ where: { slug: wa.slug }, update: {}, create: { ...wa, isActive: true } })
  }
  log(`${widgetAreas.length} widget areas seeded.`)

  // 10. Navigation menus
  log('Seeding navigation menus…')
  const menus = [
    { name: 'header', label: 'Header Menu',  location: 'HEADER'  as const },
    { name: 'footer', label: 'Footer Menu',  location: 'FOOTER'  as const },
    { name: 'sidebar',label: 'Sidebar Menu', location: 'SIDEBAR' as const },
    { name: 'mobile', label: 'Mobile Menu',  location: 'MOBILE'  as const },
  ]
  for (const m of menus) {
    await prisma.navigationMenu.upsert({ where: { name: m.name }, update: {}, create: { ...m, isActive: true } })
  }
  log(`${menus.length} navigation menus seeded.`)

  // 11. Default pages
  log('Seeding default pages…')
  const pages = [
    { title: 'About Us',       slug: 'about-us',       content: '<h1>About Us</h1><p>Welcome to Price Intelligence — your trusted source for global product prices.</p>' },
    { title: 'Privacy Policy', slug: 'privacy-policy', content: '<h1>Privacy Policy</h1><p>This Privacy Policy describes how we collect and protect your information.</p>' },
    { title: 'Contact',        slug: 'contact',        content: '<h1>Contact Us</h1><p>Get in touch with our team.</p>' },
    { title: 'Disclaimer',     slug: 'disclaimer',     content: '<h1>Disclaimer</h1><p>The prices listed on this site are for informational purposes only.</p>' },
  ]
  for (const p of pages) {
    await prisma.page.upsert({
      where:  { slug: p.slug },
      update: {},
      create: { ...p, status: 'DRAFT', authorId: admin.id },
    })
  }
  log(`${pages.length} default pages seeded.`)

  // 12. Price freshness config
  log('Seeding price freshness config…')
  const existing = await prisma.priceFreshnessConfig.findFirst()
  if (!existing) {
    await prisma.priceFreshnessConfig.create({
      data: { freshHours: 24, recentHours: 168, agingHours: 720, autoResearchEnabled: true, researchIntervalHours: 48, maxResearchSources: 10 },
    })
  }
  log('Price freshness config seeded.')

  log('\n✅ Seed complete!')
  log(`Admin login: ${adminEmail} / ${adminPassword}`)
  log('Change your password after first login!')
}

main()
  .catch((e) => { console.error('[seed] Error:', e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
