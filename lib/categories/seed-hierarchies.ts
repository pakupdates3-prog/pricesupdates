import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export interface CategoryTreeItem {
  name: string
  slug: string
  description: string
  subcategories?: {
    name: string
    slug: string
    description: string
  }[]
}

export const COMPREHENSIVE_CATEGORY_HIERARCHIES: CategoryTreeItem[] = [
  // 1. Mobile Phones (with 10 brand subcategories)
  {
    name: 'Mobile Phones',
    slug: 'mobile-phones',
    description: 'Latest mobile phone prices, reviews, full specifications, and PTA taxes in Pakistan & worldwide.',
    subcategories: [
      { name: 'Samsung Phones', slug: 'samsung-phones', description: 'Samsung Galaxy S series, Z Fold, A series prices & specs' },
      { name: 'Apple iPhone', slug: 'apple-iphones', description: 'Apple iPhone Pro Max, Plus, and base models official prices & specs' },
      { name: 'Xiaomi Phones', slug: 'xiaomi-phones', description: 'Xiaomi, Redmi, and Poco smartphone prices and specifications' },
      { name: 'Infinix Phones', slug: 'infinix-phones', description: 'Infinix Hot, Note, and Zero series prices in Pakistan' },
      { name: 'Tecno Phones', slug: 'tecno-phones', description: 'Tecno Camon, Spark, and Pova smartphone prices and specs' },
      { name: 'Vivo Phones', slug: 'vivo-phones', description: 'Vivo V series, Y series, and X flagship smartphone prices' },
      { name: 'Realme Phones', slug: 'realme-phones', description: 'Realme number series, GT, and C series official prices' },
      { name: 'Oppo Phones', slug: 'oppo-phones', description: 'Oppo Reno, Find, and A series phone prices in Pakistan' },
      { name: 'OnePlus Phones', slug: 'oneplus-phones', description: 'OnePlus flagship and Nord series prices and specs' },
      { name: 'Google Pixel Phones', slug: 'google-pixel-phones', description: 'Google Pixel official releases, camera specs, and prices' },
    ],
  },

  // 2. Laptops & Computers
  {
    name: 'Laptops',
    slug: 'laptops',
    description: 'Latest laptop prices in Pakistan, MacBook specs, Dell XPS, HP Pavilion, Lenovo ThinkPad, and benchmarks.',
    subcategories: [
      { name: 'Apple MacBooks', slug: 'apple-macbooks', description: 'MacBook Pro M3, MacBook Air M2/M3 official prices & specs' },
      { name: 'Dell Laptops', slug: 'dell-laptops', description: 'Dell XPS, Inspiron, Latitude, and Alienware laptop rates' },
      { name: 'HP Laptops', slug: 'hp-laptops', description: 'HP Pavilion, Spectre, Envy, Omen, and Victus laptop prices' },
      { name: 'Lenovo Laptops', slug: 'lenovo-laptops', description: 'Lenovo ThinkPad, Legion, IdeaPad, and Yoga laptop prices' },
      { name: 'Asus Laptops', slug: 'asus-laptops', description: 'Asus ROG, TUF Gaming, ZenBook, and VivoBook laptop specs' },
      { name: 'Gaming Laptops', slug: 'gaming-laptops', description: 'High-performance RTX gaming laptop prices and benchmarks' },
    ],
  },

  // 3. Celebrity Net Worth & Bio
  {
    name: 'Celebrity Net Worth',
    slug: 'celebrities',
    description: 'Verified celebrity net worth, age, salary, assets, career timeline, and financial intelligence worldwide.',
    subcategories: [
      { name: 'Hollywood Celebrities', slug: 'hollywood-celebrities', description: 'Hollywood actors, directors, and pop star net worth & earnings' },
      { name: 'Bollywood Celebrities', slug: 'bollywood-celebrities', description: 'Bollywood star net worth, movie fees, real estate, and assets' },
      { name: 'Pakistani Celebrities', slug: 'pakistani-celebrities', description: 'Pakistani actors, singers, and celebrity net worth, age, and bio' },
      { name: 'World Richest Actors', slug: 'world-richest-actors', description: 'World richest actors and actresses net worth ranking' },
      { name: 'Top 100 Richest Celebrities 2026', slug: 'top-100-richest-celebrities', description: 'Forbes and Bloomberg verified top 100 celebrity billionaire lists' },
      { name: 'Athletes & Sports Stars', slug: 'athletes-sports-net-worth', description: 'Football, Cricket, NBA, and Tennis star net worth & salaries' },
      { name: 'Business Billionaires', slug: 'business-billionaires', description: 'Tech founders, CEO salaries, and global billionaire net worth' },
    ],
  },

  // 4. Baby Names & Meanings
  {
    name: 'Names & Meanings',
    slug: 'names',
    description: 'Baby boy names, baby girl names, Islamic names, Quranic meanings, lucky numbers, and origin guides.',
    subcategories: [
      { name: 'Islamic Baby Names', slug: 'islamic-baby-names', description: 'Authentic Islamic baby names with Arabic meanings and Hadith references' },
      { name: 'Baby Boy Names', slug: 'baby-boy-names', description: 'Popular, unique, and modern baby boy names with meanings' },
      { name: 'Baby Girl Names', slug: 'baby-girl-names', description: 'Beautiful, modern, and royal baby girl names with Urdu meanings' },
      { name: 'Quranic Names', slug: 'quranic-names', description: 'Direct Quranic names mentioned in the Holy Quran with Surah references' },
      { name: 'Modern Arabic Names', slug: 'modern-arabic-names', description: 'Modern trending Arabic baby names and cultural origins' },
      { name: 'Urdu Names & Lucky Numbers', slug: 'urdu-names-lucky-numbers', description: 'Urdu names, lucky stones, lucky colors, and numerology' },
    ],
  },

  // 5. Cars & Automobiles (PakWheels & Google Top 20)
  {
    name: 'Cars',
    slug: 'cars',
    description: 'New car prices in Pakistan, PakWheels quotes, on-road prices, fuel average, and full vehicle specs.',
    subcategories: [
      { name: 'Toyota Cars', slug: 'toyota-cars', description: 'Toyota Corolla, Yaris, Fortuner, Hilux Revo prices & specs' },
      { name: 'Honda Cars', slug: 'honda-cars', description: 'Honda Civic, City, BR-V, HR-V prices in Pakistan' },
      { name: 'Suzuki Cars', slug: 'suzuki-cars', description: 'Suzuki Alto, Cultus, Swift, Wagon R prices and mileage' },
      { name: 'Hyundai & Kia Cars', slug: 'hyundai-kia-cars', description: 'Kia Sportage, Sorento, Hyundai Tucson, Elantra, Sonata prices' },
      { name: 'Electric Cars (EV)', slug: 'electric-cars', description: 'Electric vehicle prices, charging range, and EV battery specs' },
    ],
  },

  // 6. Bikes & Motorcycles
  {
    name: 'Bikes',
    slug: 'bikes',
    description: 'Motorcycle prices in Pakistan, Honda 125, CD 70, Yamaha YBR, Suzuki GS 150 specs and fuel economy.',
    subcategories: [
      { name: 'Honda Bikes', slug: 'honda-bikes', description: 'Honda CD 70, CG 125, CB 150F showroom prices and specs' },
      { name: 'Yamaha Bikes', slug: 'yamaha-bikes', description: 'Yamaha YBR 125, YB 125Z-DX prices and fuel economy' },
      { name: 'Suzuki Bikes', slug: 'suzuki-bikes', description: 'Suzuki GS 150, GR 150, GD 110S motorcycle prices' },
      { name: 'Electric Bikes & Scooters', slug: 'electric-bikes', description: 'E-bike prices, battery range, and electric scooter models' },
    ],
  },

  // 7. Famous Stay Hotels in Country
  {
    name: 'Hotels & Stays',
    slug: 'hotels',
    description: 'Famous luxury hotels, per-night room charges, resort bookings, and hospitality prices.',
    subcategories: [
      { name: '5-Star Luxury Hotels', slug: 'luxury-5-star-hotels', description: 'Pearl Continental, Serena, Marriott room prices and presidential suites' },
      { name: 'Resorts & Northern Stays', slug: 'resorts-northern-stays', description: 'Hunza, Skardu, Murree, and Swat luxury resort room rates' },
      { name: 'Boutique & Business Hotels', slug: 'boutique-business-hotels', description: 'Corporate business hotel room rates, Wi-Fi, and amenities' },
    ],
  },

  // 8. Famous Restaurants & Buffets
  {
    name: 'Restaurants & Dining',
    slug: 'restaurants',
    description: 'Famous restaurant menu prices, buffet rates, high tea deals, and fine dining cost for two.',
    subcategories: [
      { name: 'Buffet Rates & High Tea', slug: 'buffet-rates-high-tea', description: 'Dinner buffet per-head prices, Sunday brunch, and high tea deals' },
      { name: 'Fast Food & Burger Deals', slug: 'fast-food-deals', description: 'KFC, McDonald\'s, Hardee\'s, and gourmet burger prices' },
      { name: 'Desi & Barbecue Menus', slug: 'desi-barbecue-menus', description: 'Traditional Karahi, Tikka, Biryani, and Shinwari platter rates' },
      { name: 'Cafes & Coffee Houses', slug: 'cafes-coffee-houses', description: 'Specialty espresso, bakery cakes, and artisan cafe prices' },
    ],
  },

  // 9. Batteries & Power
  {
    name: 'Batteries & Power',
    slug: 'batteries',
    description: 'UPS batteries, deep cycle tubular batteries, solar batteries, and car battery prices in Pakistan.',
    subcategories: [
      { name: 'Tubular UPS Batteries', slug: 'tubular-batteries', description: 'Phoenix, Osaka, Daewoo, and Exide tall tubular battery prices' },
      { name: 'Solar Lithium Batteries', slug: 'solar-lithium-batteries', description: 'LiFePO4 lithium solar battery prices and life cycles' },
      { name: 'Car & Automotive Batteries', slug: 'car-batteries', description: 'Maintenance-free dry and lead-acid car battery prices' },
      { name: 'Solar Inverters & Panels', slug: 'solar-inverters-panels', description: 'Hybrid inverters, on-grid systems, and Tier 1 solar panel rates' },
    ],
  },

  // 10. Water Pumps & Industrial Equipment
  {
    name: 'Water Pumps',
    slug: 'water-pumps',
    description: 'Water pump prices, motor power, max head, and technical specs for domestic and agricultural pumps.',
    subcategories: [
      { name: 'Monoblock Domestic Pumps', slug: 'monoblock-pumps', description: '1.0 HP and 1.5 HP domestic home water pump prices' },
      { name: 'Submersible Deep Well Pumps', slug: 'submersible-pumps', description: 'Borewell submersible pump rates and motor flow capacity' },
      { name: 'Centrifugal Agricultural Pumps', slug: 'agricultural-pumps', description: 'Heavy duty agricultural diesel and electric water pumps' },
    ],
  },
]

/**
 * Seeds or updates all hierarchical categories in PostgreSQL
 */
export async function seedAllCategoryHierarchies() {
  let createdCount = 0
  let updatedCount = 0

  for (const parent of COMPREHENSIVE_CATEGORY_HIERARCHIES) {
    const parentRecord = await prisma.category.upsert({
      where: { slug: parent.slug },
      update: {
        name: parent.name,
        description: parent.description,
        isActive: true,
      },
      create: {
        name: parent.name,
        slug: parent.slug,
        description: parent.description,
        isActive: true,
      },
    })

    if (parent.subcategories) {
      for (const sub of parent.subcategories) {
        await prisma.category.upsert({
          where: { slug: sub.slug },
          update: {
            name: sub.name,
            description: sub.description,
            parentId: parentRecord.id,
            isActive: true,
          },
          create: {
            name: sub.name,
            slug: sub.slug,
            description: sub.description,
            parentId: parentRecord.id,
            isActive: true,
          },
        })
        createdCount++
      }
    }
    updatedCount++
  }

  return { parents: updatedCount, subcategories: createdCount }
}
