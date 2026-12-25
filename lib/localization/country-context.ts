export interface MarketConfig {
  code: string
  name: string
  currency: string
  currencySymbol: string
  language: string
  flag: string
  priceBrackets: Array<{ label: string; slug: string; min: number; max: number }>
  labels: {
    mobileTitle: string
    mobileSubtitle: string
    searchByPrice: string
    searchByRam: string
    topBrands: string
    browseBrands: string
    verifiedSpecs: string
    allBrands: string
    clearAll: string
    showing: string
    updatedDaily: string
    editorialPara1: string
    editorialPara2: string
    worldwideBenchmark: string
  }
}

export const MARKETS: Record<string, MarketConfig> = {
  PK: {
    code: 'PK',
    name: 'Pakistan',
    currency: 'PKR',
    currencySymbol: 'PKR',
    language: 'en',
    flag: '🇵🇰',
    priceBrackets: [
      { label: 'Under PKR 30,000', slug: 'under-30k', min: 0, max: 30000 },
      { label: 'PKR 30,000 - 50,000', slug: '30k-50k', min: 30000, max: 50000 },
      { label: 'PKR 50,000 - 80,000', slug: '50k-80k', min: 50000, max: 80000 },
      { label: 'PKR 80,000 - 150,000', slug: '80k-150k', min: 80000, max: 150000 },
      { label: 'Above PKR 150,000 (Flagships)', slug: 'flagship-150k', min: 150000, max: 9999999 },
    ],
    labels: {
      mobileTitle: 'Mobile Phone Price in Pakistan',
      mobileSubtitle: 'Verified Smartphone Price Index & Daily Retail Quotes',
      searchByPrice: 'Search Mobile By Prices',
      searchByRam: 'Search Mobile by RAM',
      topBrands: 'Top Smartphone Brands in Pakistan',
      browseBrands: 'Browse by Popular Brands:',
      verifiedSpecs: 'Verified Specs',
      allBrands: 'All Brands',
      clearAll: 'Clear All',
      showing: 'Showing available devices in Pakistan',
      updatedDaily: 'Updated Daily',
      editorialPara1:
        'When looking for a mobile phone in Pakistan, the price depends on many things. Brands like Samsung, Apple, and Xiaomi have different costs some are affordable, while others are expensive. Flagship phones with premium features cost more, but budget and mid range options give good value for money. Market demand, taxes, and import duties also play a big role. For example, 5G phones are costly due to new technology, while older models get discounted.',
      editorialPara2:
        'From my experience, online stores often have better deals than local shops, especially during sales. Exchange rates (like USD to PKR) impact pricing, so a weak rupee makes phones expensive. Warranty, refurbished units, and installment plans (like EMI) also affect the final price. If you’re smart, you can find reasonable options without overspending.',
      worldwideBenchmark:
        'Worldwide Currency & Retail Benchmark: We track international pricing across 22 global markets (USA, UK, UAE, India, China, Europe) so you can compare Pakistan retail rates with international prices.',
    },
  },
  US: {
    code: 'US',
    name: 'United States',
    currency: 'USD',
    currencySymbol: '$',
    language: 'en',
    flag: '🇺🇸',
    priceBrackets: [
      { label: 'Under $150 (Budget)', slug: 'under-150', min: 0, max: 150 },
      { label: '$150 - $300 (Affordable)', slug: '150-300', min: 150, max: 300 },
      { label: '$300 - $500 (Mid-Range)', slug: '300-500', min: 300, max: 500 },
      { label: '$500 - $800 (Upper Mid-Range)', slug: '500-800', min: 500, max: 800 },
      { label: 'Above $800 (Premium Flagships)', slug: 'flagship-800', min: 800, max: 99999 },
    ],
    labels: {
      mobileTitle: 'Mobile Phone Price in USA',
      mobileSubtitle: 'US Carrier Unlocked & Retail Smartphone Price Index',
      searchByPrice: 'Search Mobile By Prices',
      searchByRam: 'Search Mobile by RAM',
      topBrands: 'Popular Mobile Brands in USA',
      browseBrands: 'Browse by Popular Brands:',
      verifiedSpecs: 'Verified Specs',
      allBrands: 'All Brands',
      clearAll: 'Clear All',
      showing: 'Showing available devices in USA',
      updatedDaily: 'Updated Daily',
      editorialPara1:
        'The mobile phone price in USA depends on the brand, storage and whether the phone is unlocked or sold through a carrier. A Samsung Android phone price in USA can range from a budget model to a premium flagship, while a 5G Android phone usually costs more than an older 4G one. Unlocked Android phones in the mid range often give the best value for money.',
      editorialPara2:
        'Major retailers and carrier deals often provide trade-in credits and installment plans. Buying factory unlocked devices gives you the flexibility to switch networks without overspending on retail MSRP.',
      worldwideBenchmark:
        'Worldwide Price Comparison: Compare official US unlocked MSRP rates with 22 international markets including UK, UAE, Europe, India, and Pakistan.',
    },
  },
  IN: {
    code: 'IN',
    name: 'India',
    currency: 'INR',
    currencySymbol: '₹',
    language: 'en',
    flag: '🇮🇳',
    priceBrackets: [
      { label: 'Under ₹10,000 (Budget)', slug: 'under-10k', min: 0, max: 10000 },
      { label: '₹10,000 - ₹20,000 (Value)', slug: '10k-20k', min: 10000, max: 20000 },
      { label: '₹20,000 - ₹40,000 (Mid-Range)', slug: '20k-40k', min: 20000, max: 40000 },
      { label: '₹40,000 - ₹75,000 (Premium)', slug: '40k-75k', min: 40000, max: 75000 },
      { label: 'Above ₹75,000 (Flagships)', slug: 'flagship-75k', min: 75000, max: 9999999 },
    ],
    labels: {
      mobileTitle: 'Mobile Phone Price in India',
      mobileSubtitle: 'Verified Indian Market Smartphone Rates & Official Specs',
      searchByPrice: 'Search Mobile By Prices',
      searchByRam: 'Search Mobile by RAM',
      topBrands: 'Top Smartphone Brands in India',
      browseBrands: 'Browse by Popular Brands:',
      verifiedSpecs: 'Verified Specs',
      allBrands: 'All Brands',
      clearAll: 'Clear All',
      showing: 'Showing available devices in India',
      updatedDaily: 'Updated Daily',
      editorialPara1:
        'When looking for a mobile phone in India, prices range across diverse segments. Brands like Xiaomi, Realme, Vivo, Samsung, and Apple cater to both budget conscious shoppers and flagship enthusiasts. Government GST and localized assembly under Make in India keep competitive pricing.',
      editorialPara2:
        'Festive sales, bank card instant discounts, and no-cost EMI plans make premium phones much more accessible. Comparing verified retail rates ensures you secure the best deal without paying extra.',
      worldwideBenchmark:
        'Worldwide Benchmark: Compare Indian retail prices (INR) against worldwide markets across USA, UK, UAE, and Asian regional distributors.',
    },
  },
  AE: {
    code: 'AE',
    name: 'United Arab Emirates',
    currency: 'AED',
    currencySymbol: 'AED',
    language: 'en',
    flag: '🇦🇪',
    priceBrackets: [
      { label: 'Under AED 500 (Budget)', slug: 'under-500', min: 0, max: 500 },
      { label: 'AED 500 - 1,000 (Affordable)', slug: '500-1000', min: 500, max: 1000 },
      { label: 'AED 1,000 - 2,000 (Mid-Range)', slug: '1000-2000', min: 1000, max: 2000 },
      { label: 'AED 2,000 - 3,500 (High-End)', slug: '2000-3500', min: 2000, max: 3500 },
      { label: 'Above AED 3,500 (Flagships)', slug: 'flagship-3500', min: 3500, max: 99999 },
    ],
    labels: {
      mobileTitle: 'Mobile Phone Price in United Arab Emirates',
      mobileSubtitle: 'Dubai & UAE Official Retail Rates & Global Models',
      searchByPrice: 'Search Mobile By Prices',
      searchByRam: 'Search Mobile by RAM',
      topBrands: 'Top Smartphone Brands in UAE',
      browseBrands: 'Browse by Popular Brands:',
      verifiedSpecs: 'Verified Specs',
      allBrands: 'All Brands',
      clearAll: 'Clear All',
      showing: 'Showing available devices in UAE',
      updatedDaily: 'Updated Daily',
      editorialPara1:
        'Looking for a smartphone in Dubai or across the UAE? The UAE market is a global electronics hub offering competitive pricing on official TRA-approved handsets, regional specs, and dual-physical SIM versions.',
      editorialPara2:
        'Duty-free benefits and regular shopping festival offers (GITEX, DSF) provide substantial discounts on iPhones, Galaxy flagships, and Chinese performance smartphones with official authorized warranty.',
      worldwideBenchmark:
        'Global Price Index: Compare UAE Dirham rates with benchmark prices across USA, UK, India, and European Union retailers.',
    },
  },
  GB: {
    code: 'GB',
    name: 'United Kingdom',
    currency: 'GBP',
    currencySymbol: '£',
    language: 'en',
    flag: '🇬🇧',
    priceBrackets: [
      { label: 'Under £150 (Budget)', slug: 'under-150', min: 0, max: 150 },
      { label: '£150 - £300 (Affordable)', slug: '150-300', min: 150, max: 300 },
      { label: '£300 - £500 (Mid-Range)', slug: '300-500', min: 300, max: 500 },
      { label: '£500 - £800 (Upper Tier)', slug: '500-800', min: 500, max: 800 },
      { label: 'Above £800 (Flagships)', slug: 'flagship-800', min: 800, max: 99999 },
    ],
    labels: {
      mobileTitle: 'Mobile Phone Price in United Kingdom',
      mobileSubtitle: 'UK SIM-Free Smartphone Prices & Technical Specs',
      searchByPrice: 'Search Mobile By Prices',
      searchByRam: 'Search Mobile by RAM',
      topBrands: 'Top Smartphone Brands in UK',
      browseBrands: 'Browse by Popular Brands:',
      verifiedSpecs: 'Verified Specs',
      allBrands: 'All Brands',
      clearAll: 'Clear All',
      showing: 'Showing available devices in United Kingdom',
      updatedDaily: 'Updated Daily',
      editorialPara1:
        'When looking for a mobile phone in the UK, SIM-free and contract pricing can vary widely. Samsung, Apple, and Google dominate the high-end, while brands like Motorola and Xiaomi provide excellent budget options.',
      editorialPara2:
        'UK prices include 20% VAT. Purchasing unlocked handsets allows you to take advantage of cheap SIM-only network deals without being locked into expensive multi-year contracts.',
      worldwideBenchmark:
        'Worldwide Comparison: Compare UK SIM-free prices in GBP with US Dollar, Euro, and international market quotes.',
    },
  },
  ES: {
    code: 'ES',
    name: 'España',
    currency: 'EUR',
    currencySymbol: '€',
    language: 'es',
    flag: '🇪🇸',
    priceBrackets: [
      { label: 'Menos de 150 € (Económico)', slug: 'under-150', min: 0, max: 150 },
      { label: '150 € - 300 € (Asequible)', slug: '150-300', min: 150, max: 300 },
      { label: '300 € - 500 € (Gama Media)', slug: '300-500', min: 300, max: 500 },
      { label: '500 € - 800 € (Gama Alta)', slug: '500-800', min: 500, max: 800 },
      { label: 'Más de 800 € (Buques Insignia)', slug: 'flagship-800', min: 800, max: 99999 },
    ],
    labels: {
      mobileTitle: 'Precios de Teléfonos Móviles en España',
      mobileSubtitle: 'Índice de Precios Verificados de Smartphones Libres en España',
      searchByPrice: 'Buscar Móviles por Precio',
      searchByRam: 'Buscar Móviles por Memoria RAM',
      topBrands: 'Principales Marcas en España',
      browseBrands: 'Buscar por Marcas Populares:',
      verifiedSpecs: 'Especificaciones Verificadas',
      allBrands: 'Todas las Marcas',
      clearAll: 'Borrar Filtros',
      showing: 'Mostrando dispositivos disponibles en España',
      updatedDaily: 'Actualizado Diariamente',
      editorialPara1:
        'Al buscar un teléfono móvil en España, el precio varía según la gama y prestaciones. Marcas como Xiaomi, Samsung y Apple ofrecen desde opciones muy económicas hasta modelos prémium de gama alta.',
      editorialPara2:
        'Los precios oficiales en España incluyen el 21% de IVA y cuentan con 3 años de garantía oficial en la Unión Europea. Comparar precios de teléfonos libres te garantiza la mejor compra.',
      worldwideBenchmark:
        'Comparativa Global: Compara los precios oficiales en Euros con los mercados de Estados Unidos, Reino Unido y Asia.',
    },
  },
  DE: {
    code: 'DE',
    name: 'Deutschland',
    currency: 'EUR',
    currencySymbol: '€',
    language: 'de',
    flag: '🇩🇪',
    priceBrackets: [
      { label: 'Unter 150 € (Günstig)', slug: 'under-150', min: 0, max: 150 },
      { label: '150 € - 300 € (Einsteiger)', slug: '150-300', min: 150, max: 300 },
      { label: '300 € - 500 € (Mittelklasse)', slug: '300-500', min: 300, max: 500 },
      { label: '500 € - 800 € (Oberklasse)', slug: '500-800', min: 500, max: 800 },
      { label: 'Über 800 € (Flaggschiffe)', slug: 'flagship-800', min: 800, max: 99999 },
    ],
    labels: {
      mobileTitle: 'Handy Preise in Deutschland',
      mobileSubtitle: 'Geprüfte Smartphone-Preise und technische Daten ohne Vertrag',
      searchByPrice: 'Handys nach Preis suchen',
      searchByRam: 'Handys nach RAM suchen',
      topBrands: 'Top Smartphone-Marken in Deutschland',
      browseBrands: 'Nach beliebten Marken filtern:',
      verifiedSpecs: 'Geprüfte Hardware-Daten',
      allBrands: 'Alle Marken',
      clearAll: 'Filter zurücksetzen',
      showing: 'Verfügbare Geräte in Deutschland',
      updatedDaily: 'Täglich aktualisiert',
      editorialPara1:
        'Wer in Deutschland ein neues Smartphone sucht, findet eine große Auswahl von Samsung, Apple, Google und Xiaomi. Vom günstigen Einsteiger-Handy bis zum High-End-Flaggschiff variieren die Preise stark.',
      editorialPara2:
        'Alle deutschen Preise verstehen sich inklusive 19% Mehrwertsteuer mit gesetzlicher Gewährleistung. Der Kauf eines vertragsfreien Geräts ermöglicht flexible und günstige Tarife.',
      worldwideBenchmark:
        'Weltweiter Preisvergleich: Vergleiche deutsche Euro-Preise mit internationalen Märkten in den USA, UK und Asien.',
    },
  },
  FR: {
    code: 'FR',
    name: 'France',
    currency: 'EUR',
    currencySymbol: '€',
    language: 'fr',
    flag: '🇫🇷',
    priceBrackets: [
      { label: 'Moins de 150 € (Économique)', slug: 'under-150', min: 0, max: 150 },
      { label: '150 € - 300 € (Entrée de gamme)', slug: '150-300', min: 150, max: 300 },
      { label: '300 € - 500 € (Milieu de gamme)', slug: '300-500', min: 300, max: 500 },
      { label: '500 € - 800 € (Haut de gamme)', slug: '500-800', min: 500, max: 800 },
      { label: 'Plus de 800 € (Fleurons)', slug: 'flagship-800', min: 800, max: 99999 },
    ],
    labels: {
      mobileTitle: 'Prix des Téléphones Portables en France',
      mobileSubtitle: 'Indice des Prix Vérifiés des Smartphones Débloqués en France',
      searchByPrice: 'Rechercher Mobiles par Prix',
      searchByRam: 'Rechercher Mobiles par RAM',
      topBrands: 'Meilleures Marques en France',
      browseBrands: 'Parcourir par Marques Populaires :',
      verifiedSpecs: 'Fiche Technique Vérifiée',
      allBrands: 'Toutes les Marques',
      clearAll: 'Effacer les Filtres',
      showing: 'Appareils disponibles en France',
      updatedDaily: 'Mis à Jour Quotidiennement',
      editorialPara1:
        'Lors de la recherche d’un téléphone portable en France, les tarifs varient selon les catégories. Des marques réputées comme Apple, Samsung et Xiaomi proposent des modèles adaptés à chaque budget.',
      editorialPara2:
        'Les tarifs officiels français comprennent la TVA de 20% et la garantie légale européenne de 2 ans. Choisir un smartphone débloqué permet de profiter des meilleurs forfaits sans engagement.',
      worldwideBenchmark:
        'Repère Mondial : Comparez les prix français en Euros avec les marchés américain, britannique et émirati.',
    },
  },
  ID: {
    code: 'ID',
    name: 'Indonesia',
    currency: 'IDR',
    currencySymbol: 'Rp',
    language: 'id',
    flag: '🇮🇩',
    priceBrackets: [
      { label: 'Di bawah Rp 2.000.000', slug: 'under-2m', min: 0, max: 2000000 },
      { label: 'Rp 2.000.000 - Rp 4.000.000', slug: '2m-4m', min: 2000000, max: 4000000 },
      { label: 'Rp 4.000.000 - Rp 8.000.000', slug: '4m-8m', min: 4000000, max: 8000000 },
      { label: 'Rp 8.000.000 - Rp 15.000.000', slug: '8m-15m', min: 8000000, max: 15000000 },
      { label: 'Di atas Rp 15.000.000 (Flagships)', slug: 'flagship-15m', min: 15000000, max: 999999999 },
    ],
    labels: {
      mobileTitle: 'Harga HP di Indonesia',
      mobileSubtitle: 'Indeks Harga Resmi Smartphone & Spesifikasi Terverifikasi di Indonesia',
      searchByPrice: 'Cari HP Berdasarkan Harga',
      searchByRam: 'Cari HP Berdasarkan RAM',
      topBrands: 'Merk Smartphone Terpopuler di Indonesia',
      browseBrands: 'Lihat Berdasarkan Merk Populer:',
      verifiedSpecs: 'Spesifikasi Terverifikasi',
      allBrands: 'Semua Merk',
      clearAll: 'Hapus Semua',
      showing: 'Menampilkan perangkat yang tersedia di Indonesia',
      updatedDaily: 'Diperbarui Setiap Hari',
      editorialPara1:
        'Saat mencari smartphone di Indonesia, harga tergantung pada berbagai segmen resmi garansi SEIN atau distributor resmi. Merk seperti Samsung, Xiaomi, Oppo, Vivo, dan Apple menawarkan beragam pilihan mulai dari entry level hingga flagship.',
      editorialPara2:
        'Harga resmi di Indonesia sudah termasuk PPN 11% dan garansi resmi. Toko online resmi dan merchant terpercaya sering menawarkan diskon dan cicilan 0% tanpa biaya tambahan.',
      worldwideBenchmark:
        'Perbandingan Harga Global: Bandingkan harga resmi Rupiah (IDR) dengan pasar internasional di Malaysia, Singapura, UAE, dan Amerika Serikat.',
    },
  },
}

export const COUNTRIES_LIST = [
  { code: 'PK', name: 'Pakistan', currency: 'PKR', flag: '🇵🇰' },
  { code: 'ID', name: 'Indonesia', currency: 'IDR', flag: '🇮🇩' },
  { code: 'US', name: 'United States', currency: 'USD', flag: '🇺🇸' },
  { code: 'IN', name: 'India', currency: 'INR', flag: '🇮🇳' },
  { code: 'AE', name: 'United Arab Emirates', currency: 'AED', flag: '🇦🇪' },
  { code: 'SA', name: 'Saudi Arabia', currency: 'SAR', flag: '🇸🇦' },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', flag: '🇬🇧' },
  { code: 'DE', name: 'Deutschland', currency: 'EUR', flag: '🇩🇪' },
  { code: 'ES', name: 'España', currency: 'EUR', flag: '🇪🇸' },
  { code: 'FR', name: 'France', currency: 'EUR', flag: '🇫🇷' },
  { code: 'CA', name: 'Canada', currency: 'CAD', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', currency: 'AUD', flag: '🇦🇺' },
  { code: 'MY', name: 'Malaysia', currency: 'MYR', flag: '🇲🇾' },
  { code: 'BD', name: 'Bangladesh', currency: 'BDT', flag: '🇧🇩' },
  { code: 'GH', name: 'Ghana', currency: 'GHS', flag: '🇬🇭' },
  { code: 'OM', name: 'Oman', currency: 'OMR', flag: '🇴🇲' },
  { code: 'HK', name: 'Hong Kong', currency: 'HKD', flag: '🇭🇰' },
  { code: 'SG', name: 'Singapore', currency: 'SGD', flag: '🇸🇬' },
  { code: 'QA', name: 'Qatar', currency: 'QAR', flag: '🇶🇦' },
  { code: 'KW', name: 'Kuwait', currency: 'KWD', flag: '🇰🇼' },
  { code: 'EG', name: 'Egypt', currency: 'EGP', flag: '🇪🇬' },
  { code: 'TR', name: 'Turkey', currency: 'TRY', flag: '🇹🇷' },
  { code: 'TH', name: 'Thailand', currency: 'THB', flag: '🇹🇭' },
  { code: 'VN', name: 'Vietnam', currency: 'VND', flag: '🇻🇳' },
  { code: 'PH', name: 'Philippines', currency: 'PHP', flag: '🇵🇭' },
  { code: 'JP', name: 'Japan', currency: 'JPY', flag: '🇯🇵' },
  { code: 'CN', name: 'China', currency: 'CNY', flag: '🇨🇳' },
  { code: 'KR', name: 'South Korea', currency: 'KRW', flag: '🇰🇷' },
  { code: 'IT', name: 'Italy', currency: 'EUR', flag: '🇮🇹' },
  { code: 'NL', name: 'Netherlands', currency: 'EUR', flag: '🇳🇱' },
  { code: 'BR', name: 'Brazil', currency: 'BRL', flag: '🇧🇷' },
  { code: 'AR', name: 'Argentina', currency: 'ARS', flag: '🇦🇷' },
  { code: 'MX', name: 'Mexico', currency: 'MXN', flag: '🇲🇽' },
  { code: 'NZ', name: 'New Zealand', currency: 'NZD', flag: '🇳🇿' },
  { code: 'AT', name: 'Austria', currency: 'EUR', flag: '🇦🇹' },
  { code: 'BE', name: 'Belgium', currency: 'EUR', flag: '🇧🇪' },
  { code: 'HR', name: 'Croatia', currency: 'EUR', flag: '🇭🇷' },
  { code: 'CY', name: 'Cyprus', currency: 'EUR', flag: '🇨🇾' },
  { code: 'DK', name: 'Denmark', currency: 'DKK', flag: '🇩🇰' },
  { code: 'EE', name: 'Estonia', currency: 'EUR', flag: '🇪🇪' },
  { code: 'FI', name: 'Finland', currency: 'EUR', flag: '🇫🇮' },
  { code: 'HU', name: 'Hungary', currency: 'HUF', flag: '🇭🇺' },
  { code: 'IE', name: 'Ireland', currency: 'EUR', flag: '🇮🇪' },
  { code: 'MD', name: 'Moldova', currency: 'MDL', flag: '🇲🇩' },
  { code: 'NO', name: 'Norway', currency: 'NOK', flag: '🇳🇴' },
  { code: 'PL', name: 'Poland', currency: 'PLN', flag: '🇵🇱' },
  { code: 'PT', name: 'Portugal', currency: 'EUR', flag: '🇵🇹' },
  { code: 'RO', name: 'Romania', currency: 'RON', flag: '🇷🇴' },
  { code: 'RU', name: 'Russia', currency: 'RUB', flag: '🇷🇺' },
  { code: 'RS', name: 'Serbia', currency: 'RSD', flag: '🇷🇸' },
  { code: 'SK', name: 'Slovakia', currency: 'EUR', flag: '🇸🇰' },
  { code: 'SE', name: 'Sweden', currency: 'SEK', flag: '🇸🇪' },
  { code: 'CH', name: 'Switzerland', currency: 'CHF', flag: '🇨🇭' },
  { code: 'UA', name: 'Ukraine', currency: 'UAH', flag: '🇺🇦' },
  { code: 'NP', name: 'Nepal', currency: 'NPR', flag: '🇳🇵' },
  { code: 'LK', name: 'Sri Lanka', currency: 'LKR', flag: '🇱🇰' },
  { code: 'TW', name: 'Taiwan', currency: 'TWD', flag: '🇹🇼' },
  { code: 'BH', name: 'Bahrain', currency: 'BHD', flag: '🇧🇭' },
  { code: 'JO', name: 'Jordan', currency: 'JOD', flag: '🇯🇴' },
  { code: 'KE', name: 'Kenya', currency: 'KES', flag: '🇰🇪' },
  { code: 'LY', name: 'Libya', currency: 'LYD', flag: '🇱🇾' },
  { code: 'MA', name: 'Morocco', currency: 'MAD', flag: '🇲🇦' },
  { code: 'ZA', name: 'South Africa', currency: 'ZAR', flag: '🇿🇦' },
  { code: 'TZ', name: 'Tanzania', currency: 'TZS', flag: '🇹🇿' },
  { code: 'TN', name: 'Tunisia', currency: 'TND', flag: '🇹🇳' },
]

export function getMarketConfig(countryCode?: string | null): MarketConfig {
  if (!countryCode) return MARKETS.PK
  const code = countryCode.toUpperCase()
  if (MARKETS[code]) return MARKETS[code]

  // Check COUNTRIES_LIST
  const found = COUNTRIES_LIST.find((c) => c.code.toUpperCase() === code)
  const name = found?.name || code
  const currency = found?.currency || 'USD'
  const flag = found?.flag || '🌐'

  return {
    code,
    name,
    currency,
    currencySymbol: currency === 'USD' ? '$' : currency,
    language: 'en',
    flag,
    priceBrackets: [
      { label: `Under 150 ${currency} (Budget)`, slug: 'under-150', min: 0, max: 150 },
      { label: `150 - 300 ${currency} (Affordable)`, slug: '150-300', min: 150, max: 300 },
      { label: `300 - 500 ${currency} (Mid-Range)`, slug: '300-500', min: 300, max: 500 },
      { label: `500 - 800 ${currency} (Upper Tier)`, slug: '500-800', min: 500, max: 800 },
      { label: `Above 800 ${currency} (Flagships)`, slug: 'flagship-800', min: 800, max: 999999 },
    ],
    labels: {
      mobileTitle: `Mobile Phone Price in ${name}`,
      mobileSubtitle: `Verified ${name} Smartphone Rates & Technical Specifications`,
      searchByPrice: 'Search Mobile By Prices',
      searchByRam: 'Search Mobile by RAM',
      topBrands: `Top Smartphone Brands in ${name}`,
      browseBrands: 'Browse by Popular Brands:',
      verifiedSpecs: 'Verified Specs',
      allBrands: 'All Brands',
      clearAll: 'Clear All',
      showing: `Showing available devices in ${name}`,
      updatedDaily: 'Updated Daily',
      editorialPara1: `When searching for a smartphone in ${name}, prices vary according to import duty, currency rates, and retailer margins. We track official distributor rates and popular e-commerce prices to bring you accurate market data.`,
      editorialPara2: `Compare official warranty and unlocked variants across retailers in ${name} to find the best deal without paying extra fees.`,
      worldwideBenchmark: `Worldwide Price Benchmark: Compare ${name} local pricing against verified rates across 22 global markets.`,
    },
  }
}
