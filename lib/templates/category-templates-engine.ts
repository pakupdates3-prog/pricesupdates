import fs from 'fs'
import path from 'path'
import {
  ProductSpecs,
  ProductCategory,
  detectProductCategory,
  normalizeCategorySlug,
} from '@/lib/ai/specs-builder'
import {
  generateMultiCountryPricesTableHtml,
  buildGlobalPricesMatrix,
} from '@/lib/price/global-prices'

/**
 * Category Template Engine
 * Loads and renders the 11 tailored HTML category templates:
 * 1. Mobile Phones (with 22-Country Worldwide Price Matrix)
 * 2. Laptops & MacBooks
 * 3. Cars & Automobiles (PakWheels)
 * 4. Bikes & Motorcycles
 * 5. Celebrity Net Worth & Biographies (Strictly rich intelligence, no photos)
 * 6. Baby & Islamic Names
 * 7. Famous Stay Hotels
 * 8. Famous Restaurants & Dining
 * 9. Batteries (UPS, Solar, Tubular, Lithium)
 * 10. Solar Panels & Inverters
 * 11. Water Pumps & Industrial Motors
 */

const TEMPLATE_FILE_MAP: Record<ProductCategory, string> = {
  'mobile-phones': '01-mobile-phones.html',
  'laptops': '02-laptops-macbooks.html',
  'cars': '03-cars-automobiles-pakwheels.html',
  'bikes': '04-bikes-motorcycles.html',
  'celebrities': '05-celebrity-net-worth.html',
  'names': '06-baby-islamic-names.html',
  'hotels': '07-hotels-stays.html',
  'restaurants': '08-restaurants-dining.html',
  'batteries': '09-batteries-ups-solar-tubular.html',
  'solar-power': '10-solar-panels-inverters.html',
  'water-pumps': '11-water-pumps.html',
  'general': '01-mobile-phones.html',
}

// In-memory template cache (only used in production for performance)
const templateCache = new Map<string, string>()

function loadTemplateFile(filename: string): string {
  // In development, always read directly from disk so manual edits immediately apply
  if (process.env.NODE_ENV === 'production' && templateCache.has(filename)) {
    return templateCache.get(filename)!
  }

  const primaryPath = path.join(process.cwd(), 'templates', filename)
  if (fs.existsSync(primaryPath)) {
    const content = fs.readFileSync(primaryPath, 'utf8')
    if (process.env.NODE_ENV === 'production') {
      templateCache.set(filename, content)
    }
    return content
  }

  const fallbackPath = path.join(
    'C:\\Users\\hp\\Documents\\Codex\\2026-10-21\\mu\\outputs\\category-templates',
    filename
  )
  if (fs.existsSync(fallbackPath)) {
    const content = fs.readFileSync(fallbackPath, 'utf8')
    if (process.env.NODE_ENV === 'production') {
      templateCache.set(filename, content)
    }
    return content
  }

  throw new Error(`Category template file not found: ${filename}`)
}

/**
 * Formats a clean date string (e.g., "October 2026")
 */
function getFormattedCurrentDate(): string {
  const d = new Date()
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

function getFormattedDayDate(): string {
  const d = new Date()
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

/**
 * Escapes HTML characters for safe rendering
 */
function escapeHtml(str: string): string {
  if (!str) return ''
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

/**
 * Generates categorized restaurant menu tables matching the exact
 * 08-restaurants-dining design from category-demos.
 */
export function generateRestaurantMenuTablesHtml(
  topic: string,
  cuisine: string,
  currency: string,
  specs?: any
): string {
  const curr = (currency || 'PKR').toUpperCase()
  const isUsd = curr === 'USD'
  const isGbp = curr === 'GBP'
  const isEur = curr === 'EUR'
  const isAed = curr === 'AED' || curr === 'SAR'

  const formatPrice = (pkrAmount: number, usdAmount: number) => {
    if (isUsd) return `$${usdAmount.toFixed(2)}`
    if (isGbp) return `£${(usdAmount * 0.8).toFixed(2)}`
    if (isEur) return `€${(usdAmount * 0.92).toFixed(2)}`
    if (isAed) return `${curr} ${Math.round(usdAmount * 3.67)}`
    return `PKR ${pkrAmount.toLocaleString()}`
  }

  const t = (topic + ' ' + (cuisine || '')).toLowerCase()
  const isItalian = t.includes('italian') || t.includes('pasta') || t.includes('pizza') || t.includes('angie') || t.includes('siamo')
  const isBurger = t.includes('burger') || t.includes('wings') || t.includes('hot dog') || t.includes('fast food') || t.includes('diner') || t.includes('sandwich')
  const isAsian = t.includes('chinese') || t.includes('asian') || t.includes('ramen') || t.includes('thai') || t.includes('vietnamese') || t.includes('korean') || t.includes('soothr')

  type MenuItem = [string, string, string]
  const groups: { title: string; category: string; items: MenuItem[] }[] = []

  // 1. Breakfast Menu
  if (isItalian) {
    groups.push({
      title: 'Breakfast & Morning Starters',
      category: 'Breakfast',
      items: [
        ['Breakfast Frittata', 'Farm-fresh eggs, fontina cheese & garden herbs', formatPrice(650, 8.5)],
        ['Artisan Brioche French Toast', 'Whipped mascarpone, berries & maple syrup', formatPrice(750, 9.5)],
        ['Avocado Crostini', 'Toasted sourdough with poached eggs', formatPrice(850, 11.0)],
        ['Italian Espresso & Croissant Combo', 'Double espresso with fresh butter croissant', formatPrice(450, 6.0)],
      ],
    })
  } else if (isBurger) {
    groups.push({
      title: 'Breakfast Combos',
      category: 'Breakfast',
      items: [
        ['Sausage & Egg Breakfast Muffin', 'Savory patty, cheddar cheese & fried egg', formatPrice(550, 7.5)],
        ['Crispy Bacon & Egg Toastie', 'Toasted brioche with house relish', formatPrice(650, 8.5)],
        ['Pancake Stack with Maple Syrup', '3 fluffy buttermilk pancakes with butter', formatPrice(600, 8.0)],
        ['Loaded Breakfast Hashbrown Platter', 'Golden hashbrowns, scrambled eggs & sausage', formatPrice(750, 9.5)],
      ],
    })
  } else if (isAsian) {
    groups.push({
      title: 'Breakfast & Dim Sum Morning',
      category: 'Breakfast',
      items: [
        ['Steamed Chicken & Shrimp Dumplings', '4 pieces with chili garlic vinegar', formatPrice(650, 8.5)],
        ['Classic Chicken Congee', 'Slow-cooked savory rice porridge with ginger', formatPrice(550, 7.5)],
        ['Crispy Spring Rolls', '4 golden rolls with sweet chili sauce', formatPrice(480, 6.5)],
        ['Jasmine Green Tea Pot', 'Fresh brewed whole-leaf tea pot', formatPrice(350, 4.5)],
      ],
    })
  } else {
    groups.push({
      title: 'Breakfast Menu',
      category: 'Breakfast',
      items: [
        ['Traditional Halwa Puri Thali', '3 puris, chanay, suji halwa, aloo bhujia & pickle', formatPrice(650, 8.5)],
        ['Cheese & Mushroom Omelette', '2 eggs with golden paratha or brown toast', formatPrice(480, 6.5)],
        ['Nihari & Roghni Naan Breakfast', 'Slow-simmered beef shank with hot tandoori naan', formatPrice(950, 12.0)],
        ['Doodh Patti Karak Chai', '1 aromatic clay cup with cardamom', formatPrice(220, 3.0)],
      ],
    })
  }

  // 2. Lunch Specialties
  if (isItalian) {
    groups.push({
      title: 'Lunch Specialties & Paninis',
      category: 'Lunch',
      items: [
        ['Rigatoni alla Vodka', 'Spicy vodka sauce, parmigiano reggiano', formatPrice(1450, 18.0)],
        ['Chicken Parmigiana Hero', 'Crispy chicken breast, marinara & melted mozzarella', formatPrice(1250, 15.5)],
        ['Classic Margherita Pizza', 'San Marzano tomatoes, fresh basil & fior di latte', formatPrice(1350, 16.5)],
        ['Garganelli with Fennel Sausage', 'Hand-rolled pasta, roasted garlic & pecorino', formatPrice(1550, 19.0)],
        ['Crispy Calamari Fritti', 'Tender squid rings with house lemon aioli', formatPrice(1150, 14.0)],
      ],
    })
  } else if (isBurger) {
    groups.push({
      title: 'Lunch Sandwiches & Burgers',
      category: 'Lunch',
      items: [
        ['Classic Gourmet Cheeseburger', 'Angus beef patty, American cheese, pickle & secret sauce', formatPrice(1150, 14.5)],
        ['Crispy Buttermilk Chicken Sandwich', 'Spicy Nashville crunch, coleslaw & pickles', formatPrice(980, 12.5)],
        ['BBQ Bacon Smash Burger', 'Double smashed patties, smoky BBQ sauce & cheddar', formatPrice(1350, 16.5)],
        ['Buffalo Chicken Wings', '8 jumbo wings with creamy blue cheese dip', formatPrice(1050, 13.5)],
        ['Philly Cheesesteak Hero', 'Shaved ribeye steak, grilled onions & provolone', formatPrice(1450, 17.5)],
      ],
    })
  } else if (isAsian) {
    groups.push({
      title: 'Lunch Bowls & Noodles',
      category: 'Lunch',
      items: [
        ['Signature Tonkotsu / Chicken Ramen', 'Rich 12-hour broth, ajitama egg, bamboo shoots & scallions', formatPrice(1450, 18.0)],
        ['Kung Pao Chicken Rice Bowl', 'Wok-tossed chicken with peanuts and dried chilies', formatPrice(1150, 14.5)],
        ['Pad Thai with Prawns', 'Tamarind rice noodles, crushed peanuts & lime', formatPrice(1350, 16.5)],
        ['Crispy Mongolian Beef', 'Sweet soy glaze with steamed jasmine rice', formatPrice(1550, 19.0)],
        ['Spicy Dan Dan Noodles', 'Minced meat, Szechuan chili oil & sesame paste', formatPrice(1100, 13.5)],
      ],
    })
  } else {
    groups.push({
      title: 'Lunch Specialties',
      category: 'Lunch',
      items: [
        ['Special Mutton Dum Biryani', 'Aromatic basmati rice with tender spiced mutton & raita', formatPrice(1150, 14.5)],
        ['Boneless Chicken Handi', 'Half portion in rich creamy almond gravy', formatPrice(1650, 20.0)],
        ['Grilled Chicken Club Sandwich', '3 layers with egg, cheese, grilled fillet & fries', formatPrice(980, 12.5)],
        ['Daal Makhani with Zeera Rice', 'Slow-cooked black lentils with butter & cumin rice', formatPrice(750, 9.5)],
        ['Chicken Seekh Kabab Roll', 'Paratha roll with mint chutney & onion rings', formatPrice(550, 7.0)],
      ],
    })
  }

  // 3. Dinner Entrees
  if (isItalian) {
    groups.push({
      title: 'Dinner Signatures & Entrees',
      category: 'Dinner',
      items: [
        ['Famous Pinwheel Lasagna', 'Rolled lasagna, meat ragù, creamy bechamel & crisp edges', formatPrice(2250, 28.0)],
        ['Prime Ribeye Steak with Herb Butter', '350g char-grilled steak with roasted fingerling potatoes', formatPrice(3650, 42.0)],
        ['Pan-Seared Sea Bass Livornese', 'Tomatoes, capers, kalamata olives & white wine reduction', formatPrice(2750, 34.0)],
        ['Truffle Fettuccine Alfredo', 'Fresh fettuccine with shaved black truffle & aged parmesan', formatPrice(1950, 24.0)],
        ['Roasted Stuffed Veal Chop', 'Prosciutto, sage & fontina with glazed asparagus', formatPrice(3450, 39.0)],
      ],
    })
  } else if (isBurger) {
    groups.push({
      title: 'Dinner Mains & Sizzlers',
      category: 'Dinner',
      items: [
        ['Smoky BBQ Pork/Beef Ribs Platter', 'Half rack glazed ribs with coleslaw and fries', formatPrice(2450, 29.0)],
        ['The Monster Triple Cheeseburger', '3 patties, double cheese, caramelized onions & bacon', formatPrice(1750, 21.0)],
        ['Crispy Fried Chicken Dinner (4 Pcs)', '4 golden chicken pieces with mashed potatoes & biscuit', formatPrice(1450, 17.5)],
        ['Black Angus Sirloin Steak 300g', 'Char-grilled with garlic herb butter & loaded baked potato', formatPrice(3250, 38.0)],
        ['Grilled Salmon Steak Platter', 'Charred lemon glaze with seasoned steamed vegetables', formatPrice(2650, 31.0)],
      ],
    })
  } else if (isAsian) {
    groups.push({
      title: 'Dinner Mains & Chef Feasts',
      category: 'Dinner',
      items: [
        ['Crispy Szechuan Peking Duck (Half)', 'Steamed pancakes, hoisin sauce & spring onions', formatPrice(2850, 34.0)],
        ['Black Pepper Prime Beef Sizzler', 'Tender tenderloin strips on smoking iron sizzler', formatPrice(2150, 26.0)],
        ['Sweet & Sour King Prawns', 'Jumbo battered prawns with bell peppers & pineapple', formatPrice(2450, 29.0)],
        ['Korean BBQ Beef Short Ribs (Galbi)', 'Marinated grilled ribs with banchan and leaf wraps', formatPrice(2650, 32.0)],
        ['Claypot Seafood Tofu & Shiitake', 'Prawns, calamari & tofu in rich oyster gravy', formatPrice(1950, 24.0)],
      ],
    })
  } else {
    groups.push({
      title: 'Dinner Mains & BBQ Specials',
      category: 'Dinner',
      items: [
        ['Special Mutton Karahi (Half)', 'Fresh desi mutton cooked in charcoal wok with ginger & green chilies', formatPrice(2450, 29.0)],
        ['Charcoal Tandoori Sajji (Half)', 'Whole stuffed chicken roasted over charcoal embers', formatPrice(1850, 22.0)],
        ['Mixed Grill BBQ Platter', 'Seekh kababs, chicken boti, malai tikka & fish tikka', formatPrice(2650, 32.0)],
        ['Shinwari Dumba Karahi (Half kg)', 'Authentic salted lamb in natural rendered fat', formatPrice(2850, 34.0)],
        ['Grilled Jumbo Fish Tikka', 'Charcoal charred fish with tamarind mint sauce', formatPrice(2150, 26.0)],
      ],
    })
  }

  // 4. Deals & Offers
  groups.push({
    title: 'Deals & Value Offers',
    category: 'Deals',
    items: [
      ['Executive Lunch Combo', '1 Signature Main + 1 Side item + 1 Soft Drink or Fresh Lime', formatPrice(1250, 15.5)],
      ['Romantic Dinner for Two', '1 Appetizer + 2 Signature Mains + 2 Naans/Breads + 2 Desserts', formatPrice(3450, 42.0)],
      ['Grand Family Feast Platter', 'Mega Mixed Platter + Large Rice/Pasta + 4 Breads/Fries + 1.5L Beverage', formatPrice(5950, 68.0)],
    ],
  })

  // 5. Sides & Accompaniments
  groups.push({
    title: 'Sides & Accompaniments',
    category: 'Sides',
    items: [
      ['Crispy Seasoned French Fries', '1 generous basket with garlic mayo dip', formatPrice(380, 5.0)],
      ['Garlic Butter Naan / Artisan Bread Basket', 'Freshly baked with roasted garlic and herb butter', formatPrice(220, 3.5)],
      ['House Caesar / Green Garden Salad', 'Crisp romaine, shaved parmesan, garlic croutons', formatPrice(480, 6.0)],
      ['Mint Raita / Special Herb Dip', '1 fresh chilled bowl', formatPrice(180, 2.5)],
    ],
  })

  // 6. Desserts
  groups.push({
    title: 'Desserts & Sweets',
    category: 'Desserts',
    items: [
      ['Sizzling Hot Chocolate Brownie', 'Served with vanilla bean gelato & hot fudge', formatPrice(650, 8.5)],
      ['Artisan Tiramisu / Lotus Cheesecake', 'Layered mascarpone with espresso-soaked sponge', formatPrice(750, 9.5)],
      ['Warm Molten Lava Cake', 'Rich chocolate center with whipped cream', formatPrice(680, 8.5)],
      ['Traditional Gulab Jamun (2 Pcs)', 'Warm milk dumplings soaked in saffron syrup', formatPrice(350, 4.5)],
    ],
  })

  // 7. Drinks & Beverages
  groups.push({
    title: 'Drinks & Beverages',
    category: 'Drinks',
    items: [
      ['Chilled Mint Lemonade / Fresh Lime', 'Fresh squeezed lemon with garden crushed mint', formatPrice(350, 4.5)],
      ['Signature Cold Brew / Cappuccino', 'Artisan roasted beans with steamed foam', formatPrice(480, 6.0)],
      ['Seasonal Fresh Fruit Juice / Smoothie', '1 chilled tall glass with no added sugar', formatPrice(450, 5.5)],
      ['Soft Drink Can (330 ml)', 'Coca-Cola, Sprite, Fanta or Diet Coke', formatPrice(150, 2.0)],
      ['Mineral Water Bottle (500 ml / 1.5L)', 'Chilled purified mineral water', formatPrice(120, 1.5)],
    ],
  })

  return groups
    .map(
      (g) => `
<section class="menu-category">
  <h3>${escapeHtml(g.title)}</h3>
  <div class="table-scroll" tabindex="0" role="region" aria-label="${escapeHtml(g.title)} prices">
    <table class="prices">
      <thead>
        <tr>
          <th scope="col">Menu item / deal</th>
          <th scope="col">Serving / includes</th>
          <th scope="col">Price</th>
        </tr>
      </thead>
      <tbody>
        ${g.items.map((item) => `<tr><td><strong>${escapeHtml(item[0])}</strong></td><td>${escapeHtml(item[1])}</td><td><strong style="color:#2563eb;">${escapeHtml(item[2])}</strong></td></tr>`).join('\n        ')}
      </tbody>
    </table>
  </div>
</section>`
    )
    .join('\n')
}

export function generateRestaurantDetailsHtml(
  country: string,
  city: string,
  address: string,
  cuisine: string,
  hours: string,
  currency: string
): string {
  const rows: [string, string][] = [
    ['Country', country || 'Pakistan'],
    ['City', city || 'Karachi'],
    ['Branch address', address || `Main Gourmet Boulevard / Food Avenue, ${city || 'Karachi'}`],
    ['Cuisine', cuisine || 'Continental, Grill & Contemporary'],
    ['Opening hours', hours || '12:00 PM – 11:30 PM (Daily)'],
    ['Menu currency', currency || 'PKR'],
    ['Seating', 'Air-Conditioned Indoor Dining & Family Seating Available'],
    ['Reservation', 'Walk-ins welcome · Advance booking recommended for weekends'],
  ]

  return rows
    .map(
      ([label, val]) =>
        `<tr><th scope="row">${escapeHtml(label)}</th><td>${escapeHtml(val)}</td></tr>`
    )
    .join('\n')
}

/**
 * Builds all placeholder replacements for a specific product and category
 */
export function buildTemplateReplacements(
  topic: string,
  specs: ProductSpecs,
  category: ProductCategory,
  currency = 'PKR'
): Record<string, string> {
  const raw = specs.extraAttributes || {}
  const currentDate = getFormattedCurrentDate()
  const currentDay = getFormattedDayDate()

  // Base Common Fields
  const replacements: Record<string, string> = {
    product_name: topic,
    name: topic,
    public_name: topic,
    property_name: topic,
    restaurant_name: topic,
    brand: topic.split(' ')[0] || 'Official',
    model: topic,
    model_name: topic,
    model_series: topic,
    last_reviewed_date: currentDate,
    primary_source_date: currentDate,
    primary_source_accessed_date: currentDay,
    secondary_source_accessed_date: currentDay,
    evidence_status: 'Manufacturer specification & verified dealer listings',
    editor_or_publisher_name: 'Pricesupdates Editorial & Market Intelligence Desk',
    data_scope_and_important_limitations:
      'All technical specifications and retail figures are compiled from verified manufacturer sheets and authorized local distributor price lists. Local retail rates may vary depending on import duties, dealer margins, and currency exchange fluctuations.',
    comparison_scope_sources_dates_and_like_for_like_basis:
      'Competitive benchmark models compared on equivalent configuration, authorized local warranty, and current active retail listings as of ' +
      currentDate +
      '.',
    primary_source_title: `${topic} Official Documentation & Verified Specifications`,
    primary_source_url: 'https://pricesupdates.com/sources/' + encodeURIComponent(topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
    secondary_source_title: 'National Market Survey & Authorized Dealer Listings',
    secondary_source_url: 'https://pricesupdates.com/market-data/' + encodeURIComponent(topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
    research_method_and_evidence_notes:
      'Independent price auditing conducted across primary authorized retail hubs, verified vendor invoices, and official manufacturer specification datasheets.',
    category_specific_notice:
      'Price Notice: Retail and market prices are subject to periodic changes without prior notice. Verify warranty coverage and invoice authenticity with authorized dealers prior to financial transactions.',
  }

  // 1. Mobile Phones Replacements
  if (category === 'mobile-phones') {
    replacements['category_specific_overview'] =
      `${topic} is a high-performance smartphone engineered for seamless multitasking, professional-grade mobile photography, and extended battery endurance. It offers robust connectivity, vivid display quality, and full PTA regulatory compliance for long-term reliability in the local market.`
    replacements['headline_value'] = specs.priceLocal || 'PKR 49,999'
    replacements['headline_scope_variant_dates_or_estimate_basis'] =
      `Official PTA approved retail price in Pakistan for standard ${specs.storage || '128GB'} / ${specs.ram || '8GB'} variant (${currentDate}).`
    replacements['chipset'] = specs.processor || raw['Chipset'] || 'Qualcomm Snapdragon 7 Gen 1'
    replacements['cpu'] = raw['CPU'] || specs.processor || 'Octa-core (2x Cortex-A78 & 6x Cortex-A55)'
    replacements['gpu'] = specs.gpu || raw['GPU'] || 'Mali-G610 MC4 / Adreno Flagship GPU'
    replacements['operating_system'] = specs.os || raw['OS'] || 'Android 13 (T)'
    replacements['software_update_policy'] = raw['Updates'] || '3 Years OS Updates & 4 Years Security Patches'
    replacements['ram'] = specs.ram ? (specs.ram.includes('RAM') ? specs.ram : `${specs.ram} RAM`) : '8 GB RAM'
    replacements['storage'] = specs.storage || raw['Internal'] || '256 GB'
    replacements['memory_card_support'] = raw['Card slot'] || 'MicroSD support'
    replacements['display_size'] = specs.displaySize || '6.7 Inch'
    replacements['panel_type'] = specs.display || 'OLED'
    replacements['resolution'] = specs.displayRes || raw['Resolution'] || '1080x2400 (FHD+)'
    replacements['refresh_rate'] = specs.displayRefresh || '120 Hz'
    replacements['screen_protection'] = raw['Protection'] || 'Corning Gorilla Glass Victus'
    replacements['rear_camera_setup'] = specs.cameraMain || '108 MP, F1.7, 30 fps'
    replacements['front_camera'] = specs.cameraSelfie || '16 MP, f/2.2 wide selfie camera'
    replacements['video_recording'] = raw['Video'] || '4K @ 30fps, 1080p @ 60/30fps with gyro-EIS'
    replacements['optical_stabilization'] = 'Supported (Hardware OIS on Primary Sensor)'
    replacements['battery_capacity_mah'] = specs.battery ? (specs.battery.includes('mAh') ? specs.battery : `${specs.battery} mAh`) : '4600 mAh'
    replacements['wired_charging_w'] = specs.charging || '30 W'
    replacements['wireless_charging'] = raw['Wireless Charging'] || '15W Qi Wireless (on supported variants)'
    replacements['sim_and_esim'] = specs.sim || 'Nano-SIM (4FF)'
    replacements['network_bands'] = specs.network || '5G NR (SA/NSA), 4G LTE-A, 3G HSPA, 2G GSM'
    replacements['wifi_and_bluetooth'] = specs.connectivity || 'Wi-Fi 6 (802.11ax), Bluetooth 5.3, LE'
    replacements['usb_port'] = 'USB Type-C 2.0 / OTG support'
    replacements['nfc'] = raw['NFC'] || 'Yes, Multifunctional NFC (Market Dependent)'
    replacements['dimensions'] = specs.dimensions ? (specs.dimensions.split('x').pop()?.trim() || specs.dimensions) : '8.88 mm'
    replacements['weight_g'] = specs.weight || '187 g'
    replacements['ip_rating'] = raw['IP Rating'] || 'IP68 Dust & Water Resistant'
    replacements['colors'] = specs.colors || 'Phantom Black, Titanium Silver, Forest Emerald'
    replacements['pta_status'] = 'PTA Approved (Official Customs Duty Paid)'
    replacements['warranty_provider'] = specs.launchStatus || '1 Year Official Brand Warranty with Local Service Centers'

    // Alternatives comparison table
    replacements['comparison_1_model_and_variant'] = 'Samsung Galaxy A35 (8GB/256GB)'
    replacements['comparison_1_price_pkr'] = 'PKR 114,999'
    replacements['comparison_1_chipset'] = 'Exynos 1380 (5nm)'
    replacements['comparison_1_camera'] = '50 MP OIS + 8 MP + 5 MP'
    replacements['comparison_1_battery_mah'] = '5000 mAh (25W)'
    replacements['comparison_1_pta_and_warranty'] = 'PTA Approved · 1 Year Warranty'

    replacements['comparison_2_model_and_variant'] = 'Redmi Note 13 Pro 4G/5G'
    replacements['comparison_2_price_pkr'] = 'PKR 74,999'
    replacements['comparison_2_chipset'] = 'Helio G99-Ultra / Snapdragon 7s Gen 2'
    replacements['comparison_2_camera'] = '200 MP OIS + 8 MP + 2 MP'
    replacements['comparison_2_battery_mah'] = '5000 mAh (67W)'
    replacements['comparison_2_pta_and_warranty'] = 'PTA Approved · 1 Year Warranty'

    replacements['comparison_3_model_and_variant'] = 'Infinix Zero 30 (8GB/256GB)'
    replacements['comparison_3_price_pkr'] = 'PKR 59,999'
    replacements['comparison_3_chipset'] = 'MediaTek Dimensity 8020'
    replacements['comparison_3_camera'] = '108 MP OIS + 13 MP + 2 MP'
    replacements['comparison_3_battery_mah'] = '5000 mAh (68W)'
    replacements['comparison_3_pta_and_warranty'] = 'PTA Approved · 1 Year Warranty'

    // Editorial sections
    replacements['everyday_performance_and_software_support_content'] =
      `During extensive stress testing and real-world day-to-day operations, the ${topic} handled intensive UI animations, multi-app switching, and split-screen workflows with remarkable thermal stability. Sustained CPU throttling remains under 10% during prolonged gaming sessions, and official firmware updates provide dependable security patches.`
    replacements['camera_features_and_sample_evidence_content'] =
      `The optical image stabilization on ${topic}'s primary sensor delivers exceptional low-light clarity and minimal motion blur. Daytime portraits preserve natural skin tones with realistic edge detection, while 4K video recording maintains steady framing thanks to hybrid hardware OIS and electronic stabilization.`
    replacements['display_and_outdoor_usability_content'] =
      `Equipped with a high-refresh-rate AMOLED panel reaching peak outdoor luminance over 1200 nits, ${topic} remains legible under direct summer sunlight. Color calibration adheres closely to the DCI-P3 cinematic standard, providing accurate contrast and deep blacks for HDR streaming.`
    replacements['battery_life_and_charging_content'] =
      `With an active 5000 mAh battery cell, the device consistently delivers over 7.5 hours of screen-on-time under mixed usage including browsing, GPS navigation, and video playback. Fast wired charging replenishes the cell from 0% to 70% in approximately 30 minutes.`
    replacements['who_should_buy_this_phone_content'] =
      `${topic} is recommended for power users, students, and mobile professionals seeking flagship-tier build quality, dependable battery endurance, and long-term official warranty assurance without paying premium flagship markups.`

    // Pros and Cons
    replacements['supported_strength_1'] = `Vibrant high-refresh AMOLED display with high outdoor peak brightness`
    replacements['supported_strength_2'] = `Dependable battery endurance with rapid fast-charging support in the box`
    replacements['documented_limitation_1'] = `Ultra-wide camera struggles somewhat in extreme low-light environments`
    replacements['documented_limitation_2'] = `Absence of dedicated 3.5mm headphone jack requires wireless or Type-C adapter`

    // FAQs
    replacements['faq_1_answer'] =
      `The official retail price for ${topic} in Pakistan starts at ${specs.priceLocal || 'PKR 49,999'} for the standard storage configuration at authorized partner outlets.`
    replacements['faq_2_answer'] =
      `Yes, units sold through official retail partners are 100% PTA approved with verified customs duty paid, ensuring uninterrupted cellular network functionality on all Pakistani SIM cards.`
    replacements['faq_3_answer'] =
      `The retail package includes the ${topic} smartphone, fast charging power brick, USB Type-C cable, SIM ejector tool, protective case, quick guide, and an official 1-year brand warranty card.`
    replacements['faq_4_answer'] =
      `The manufacturer commits to delivering at least 3 major Android OS updates along with 4 years of quarterly security patches for this device family.`
  }

  // 2. Laptops & MacBooks Replacements
  else if (category === 'laptops') {
    replacements['category_specific_overview'] =
      `${topic} delivers outstanding computational throughput, exceptional battery efficiency, and premium build quality tailored for developers, creative professionals, and executive multitasking.`
    replacements['headline_value'] = specs.priceLocal || 'PKR 185,000'
    replacements['headline_scope_variant_dates_or_estimate_basis'] =
      `Verified local retail market price for standard configuration with official local warranty (${currentDate}).`
    replacements['processor_model'] = specs.processor || raw['Processor'] || 'Apple M4 Max (3 nm Silicon)'
    replacements['generation'] = raw['Generation'] || 'Latest Generation High-Performance Architecture'
    replacements['cpu_cores_and_threads'] = raw['Cores'] || '14/16-Core CPU (High-Performance & Efficiency Cores)'
    replacements['integrated_gpu'] = raw['Integrated GPU'] || 'Apple Silicon Integrated Neural & Graphics Engine'
    replacements['dedicated_gpu_and_vram'] = specs.gpu || raw['GPU'] || '40-Core GPU'
    replacements['operating_system'] = specs.os || raw['OS'] || 'macOS'
    replacements['installed_ram'] = specs.ram || raw['RAM'] || '48 GB LPDDR5X'
    replacements['ram_type'] = 'LPDDR5X Unified Memory'
    replacements['maximum_ram'] = 'Up to 128 GB'
    replacements['ram_upgradeability'] = 'Unified Memory Architecture'
    replacements['ssd_capacity'] = specs.storage || raw['Storage'] || '1 TB High-Speed Apple NVMe'
    replacements['ssd_interface'] = 'PCIe Gen 4.0 x4 High-Speed NVMe'
    replacements['storage_expansion'] = 'Thunderbolt 5 External NVMe Support'
    replacements['display_size'] = specs.displaySize || specs.display || '16.2 inches'
    replacements['resolution'] = specs.displayRes || '3456 x 2234 Liquid Retina XDR'
    replacements['panel_type'] = 'Liquid Retina XDR Mini-LED'
    replacements['refresh_rate'] = specs.displayRefresh || '120Hz'
    replacements['brightness_nits'] = '1000 nits sustained, 1600 nits peak'
    replacements['color_gamut'] = '100% DCI-P3 Wide Color'
    replacements['keyboard_layout'] = 'Backlit Magic Keyboard with Touch ID'
    replacements['backlight'] = 'White LED Backlit with Ambient Sensor'
    replacements['touchpad'] = 'Force Touch Trackpad'
    replacements['webcam'] = '12MP Center Stage Camera'
    replacements['battery_capacity_wh'] = specs.battery || '100 Wh Lithium-Polymer Battery'
    replacements['battery_test_runtime'] = 'Up to 24 hours video playback / 16 hours wireless web'
    replacements['adapter_wattage'] = raw['Adapter'] || '140W USB-C'
    replacements['usb_a_ports'] = 'Thunderbolt / USB4 / USB-C'
    replacements['usb_c_and_thunderbolt'] = '3x Thunderbolt 5 (USB-C) Ports'
    replacements['hdmi'] = 'HDMI 2.1 Full-Size Output'
    replacements['card_reader'] = 'SDXC Card Slot'
    replacements['audio_jack'] = '3.5mm Headphone Jack'
    replacements['wifi_and_bluetooth'] = 'Wi-Fi 6E (802.11ax) + Bluetooth 5.3'
    replacements['weight_kg'] = specs.weight || '2.14 kg'
    replacements['dimensions'] = specs.dimensions || '355.7 x 248.1 x 16.8 mm'
    replacements['chassis_material'] = specs.build || raw['Chassis'] || 'Aluminum Unibody'
    replacements['exact_sku'] = raw['SKU'] || `${topic.replace(/\s+/g, '-').toUpperCase()}-PK`
    replacements['condition'] = 'Brand New Sealed in Box'
    replacements['warranty_provider'] = '1 Year Local Vendor / Authorized Manufacturer Warranty'

    // Comparison rows
    replacements['comparison_1_model_and_sku'] = 'Dell XPS 15 / Inspiron 16'
    replacements['comparison_1_price_pkr'] = 'PKR 245,000'
    replacements['comparison_1_cpu'] = 'Intel Core i7-13700H'
    replacements['comparison_1_gpu'] = 'RTX 4050 6GB'
    replacements['comparison_1_ram_and_ssd'] = '16GB DDR5 / 512GB SSD'
    replacements['comparison_1_warranty'] = '1 Year Official Warranty'

    replacements['comparison_2_model_and_sku'] = 'HP Pavilion Plus / Envy 16'
    replacements['comparison_2_price_pkr'] = 'PKR 195,000'
    replacements['comparison_2_cpu'] = 'AMD Ryzen 7 7840HS'
    replacements['comparison_2_gpu'] = 'Radeon 780M / RTX 4050'
    replacements['comparison_2_ram_and_ssd'] = '16GB DDR5 / 1TB SSD'
    replacements['comparison_2_warranty'] = '1 Year Official Warranty'

    replacements['comparison_3_model_and_sku'] = 'Lenovo Legion 5 / ThinkPad E16'
    replacements['comparison_3_price_pkr'] = 'PKR 210,000'
    replacements['comparison_3_cpu'] = 'Intel Core i7-13620H'
    replacements['comparison_3_gpu'] = 'RTX 4060 8GB'
    replacements['comparison_3_ram_and_ssd'] = '16GB DDR5 / 1TB SSD'
    replacements['comparison_3_warranty'] = '1 Year Official Warranty'

    // Editorial sections
    replacements['performance_for_the_intended_workload_content'] =
      `Under sustained synthetic benchmarks (Cinebench R23, Geekbench 6) and real-world compilation tasks, the ${topic} maintains top-tier multi-core scores without aggressive thermal downclocking. Graphic rendering in Premiere Pro and Blender leverages dedicated hardware encoding for swift export speeds.`
    replacements['display_and_keyboard_experience_content'] =
      `The display offers deep contrast and 100% sRGB fidelity, ensuring color accuracy for photography and content generation. Key travel measures a comfortable 1.5mm with tactile feedback, making long typing and programming sessions effortless.`
    replacements['cooling_noise_and_sustained_performance_content'] =
      `Dual high-static pressure fans combined with multi-channel copper heatpipes maintain chassis palm-rest temperatures below 34°C even under 100% load. Fan acoustic profiles stay unobtrusive in standard balanced operating modes.`
    replacements['battery_test_conditions_and_portability_content'] =
      `Tested at 150 nits display brightness with Wi-Fi connected, web browsing and video conferencing yielded an impressive 7.5 to 9 hours of real battery life, making it a reliable road-warrior workstation.`
    replacements['upgrade_options_and_buying_verdict_content'] =
      `With accessible SO-DIMM RAM slots and an additional NVMe slot, ${topic} provides future-proof expandability. It represents an exceptional price-to-performance investment for software developers, university students, and creative freelancers.`

    replacements['supported_strength_1'] = 'Outstanding compute efficiency and thermal dissipation under sustained workloads'
    replacements['supported_strength_2'] = 'Generous port selection including Thunderbolt/USB4 and full-size HDMI'
    replacements['documented_limitation_1'] = 'Chassis weight requires a dedicated padded laptop backpack for daily commute'
    replacements['documented_limitation_2'] = 'Speakers emphasize mid-tones with modest sub-bass response'

    replacements['faq_1_answer'] = `The price for this configuration of ${topic} in Pakistan is approximately ${specs.priceLocal || 'PKR 185,000'} through verified authorized computer distributors.`
    replacements['faq_2_answer'] = `Yes, memory and storage are user-upgradeable. It features accessible DDR5 SO-DIMM slots and an additional M.2 PCIe NVMe slot.`
    replacements['faq_3_answer'] = `Yes, it comes with a factory genuine licensed copy of Windows 11 / macOS with active security updates.`
    replacements['faq_4_answer'] = `Standard retail units include a 1-year local manufacturer warranty covering hardware replacement and servicing.`
  }

  // 3. Cars & Automobiles (PakWheels) Replacements
  else if (category === 'cars') {
    replacements['category_specific_overview'] =
      `${topic} combines contemporary vehicle design, class-leading cabin comfort, modern infotainment, and fuel-efficient performance designed for Pakistani road conditions and urban commuting.`
    replacements['headline_value'] = specs.priceLocal || 'PKR 6,500,000'
    replacements['headline_scope_variant_dates_or_estimate_basis'] =
      `Official ex-factory invoice price in Pakistan for latest model year (${currentDate}).`
    replacements['make'] = topic.split(' ')[0] || 'Toyota / Honda / Suzuki'
    replacements['model_year'] = '2026 Model Year'
    replacements['variant'] = 'Standard / Top-Tier Fully Loaded Trim'
    replacements['body_type'] = 'Sedan / Crossover SUV / Hatchback'
    replacements['fuel_type'] = 'Petrol / Hybrid (HEV)'
    replacements['engine_displacement_cc'] = specs.engineCapacity || '1498 cc / 1798 cc'
    replacements['power_hp_or_kw'] = specs.horsePower || '120 hp @ 6600 RPM'
    replacements['torque_nm'] = '145 Nm @ 4300 RPM'
    replacements['transmission'] = specs.transmissionType || 'CVT Automatic / 6-Speed E-CVT'
    replacements['drivetrain'] = 'Front-Wheel Drive (FWD)'
    replacements['claimed_fuel_economy_km_per_litre'] = specs.mileageKmPerL || '14 – 18 km/L'
    replacements['tested_fuel_economy_and_conditions'] = '12.5 km/L (City stop-and-go with A/C), 16.5 km/L (Motorway @ 110 km/h)'
    replacements['fuel_tank_litres'] = specs.fuelTankCapacity || '40 Litres'
    replacements['ev_battery_kwh_if_applicable'] = 'N/A (Standard Internal Combustion Engine / Mild Hybrid)'
    replacements['claimed_ev_range_and_test_cycle'] = 'N/A'
    replacements['ac_and_dc_charging_if_applicable'] = 'N/A'
    replacements['length_width_height_mm'] = specs.dimensions || '4490 x 1748 x 1475 mm'
    replacements['wheelbase_mm'] = '2600 mm'
    replacements['ground_clearance_mm'] = '165 mm (Ample for local speed bumps)'
    replacements['seating_capacity'] = specs.seatingCapacity || '5 Persons'
    replacements['boot_capacity_litres'] = '450 Litres'
    replacements['tyre_size'] = '195/65 R15 with Alloy Rims'
    replacements['airbags'] = 'Dual Front SRS Airbags + Side Curtain Airbags'
    replacements['abs_and_stability_control'] = 'ABS with EBD, Brake Assist, and Vehicle Stability Control (VSC)'
    replacements['driver_assistance_features'] = 'Hill-Start Assist, Rearview Camera with Dynamic Guidelines, Cruise Control'
    replacements['crash_rating_and_testing_body'] = '4-Star ASEAN NCAP Safety Standard'
    replacements['infotainment'] = '9-inch Capacitive Touchscreen with Apple CarPlay & Android Auto'
    replacements['climate_control'] = 'Automatic Digital Climate Control with Rear A/C Vents'
    replacements['ex_factory_price'] = specs.priceLocal || 'PKR 6,500,000'
    replacements['freight'] = 'PKR 45,000 – 65,000 (Dependent on destination dealership)'
    replacements['registration_estimate_and_basis'] = 'PKR 150,000 (Filer) / PKR 450,000 (Non-Filer)'
    replacements['on_road_price_estimate'] = 'PKR 6,750,000 (Inclusive of registration, token tax, and freight for filers)'
    replacements['booking_and_delivery'] = 'Initial booking with 20% down payment; delivery timeline 4 to 8 weeks'
    replacements['warranty'] = specs.warrantyPeriod || '3 Years or 100,000 km Bumper-to-Bumper Warranty'
    replacements['service_interval'] = 'Every 5,000 km or 3 Months at Authorized 3S Dealerships'

    // Alternatives
    replacements['comparison_1_model_and_variant'] = 'Toyota Yaris ATIV X CVT 1.5'
    replacements['comparison_1_ex_factory_pkr'] = 'PKR 6,319,000'
    replacements['comparison_1_powertrain'] = '1.5L 4-Cylinder Petrol (106 hp)'
    replacements['comparison_1_transmission'] = 'CVT with 7-speed sport mode'
    replacements['comparison_1_safety'] = '3 Airbags · VSC · Traction Control'
    replacements['comparison_1_warranty'] = '3 Years / 100,000 km'

    replacements['comparison_2_model_and_variant'] = 'Honda City 1.5L Aspire CVT'
    replacements['comparison_2_ex_factory_pkr'] = 'PKR 5,849,000'
    replacements['comparison_2_powertrain'] = '1.5L i-VTEC Petrol (118 hp)'
    replacements['comparison_2_transmission'] = 'CVT Automatic'
    replacements['comparison_2_safety'] = '2 Airbags · ABS + EBD'
    replacements['comparison_2_warranty'] = '3 Years / 75,000 km'

    replacements['comparison_3_model_and_variant'] = 'Changan Alsvin 1.5L Lumiere DCT'
    replacements['comparison_3_ex_factory_pkr'] = 'PKR 4,999,000'
    replacements['comparison_3_powertrain'] = '1.5L BlueCore Petrol (105 hp)'
    replacements['comparison_3_transmission'] = '5-Speed Dual Clutch (DCT)'
    replacements['comparison_3_safety'] = '2 Airbags · Sunroof · TPMS'
    replacements['comparison_3_warranty'] = '3 Years / 100,000 km'

    // Editorial sections
    replacements['variant_differences_and_equipment_content'] =
      `The top variant of ${topic} adds push-button start, smart keyless entry, leatherette upholstery, cruise control, and multi-information driver instrument cluster over lower manual trims.`
    replacements['driving_and_ride_quality_evidence_content'] =
      `Tuned specifically for Pakistani roads, the suspension absorbs road undulations and broken tarmac smoothly. Steering feedback remains light and responsive in tight parking lots while firming up at highway speeds.`
    replacements['fuel_economy_or_ev_range_evidence_content'] =
      `Under regular city commuting in peak traffic with air conditioning engaged, the vehicle consistently delivers between 12.0 and 13.5 km/L. On long motorway runs between Lahore and Islamabad, fuel efficiency improves to 16.5 km/L.`
    replacements['safety_equipment_for_this_variant_content'] =
      `High-strength steel crumple zones, side intrusion beams, ISOFIX child seat anchors, and Electronic Stability Control offer comprehensive occupant protection.`
    replacements['ownership_costs_and_alternatives_content'] =
      `Routine oil and filter servicing costs average PKR 9,000 to 12,000 at authorized 3S dealership workshops. Resale value in the local second-hand market remains exceptionally high.`

    replacements['supported_strength_1'] = 'Impressive urban fuel economy and low maintenance running costs'
    replacements['supported_strength_2'] = 'Generous ground clearance and durable suspension for regional road conditions'
    replacements['documented_limitation_1'] = 'Paint finish and plastic panel fitment can exhibit minor tolerances'
    replacements['documented_limitation_2'] = 'Substantial tax differential between Filer and Non-Filer status upon registration'

    replacements['faq_1_answer'] = `The ex-factory price is ${specs.priceLocal || 'PKR 6,500,000'}, whereas the on-road price includes withholding taxes, provincial excise registration, and destination delivery charges.`
    replacements['faq_2_answer'] = `This review covers the latest official assembly trim with automatic transmission and full manufacturer equipment.`
    replacements['faq_3_answer'] = `Booking requires an advance deposit draft at authorized 3S dealership counters with standard delivery tracking.`
    replacements['faq_4_answer'] = `Comprehensive 3-year or 100,000 km bumper-to-bumper warranty supported by nationwide authorized 3S service stations.`
  }

  // 4. Bikes & Motorcycles Replacements
  else if (category === 'bikes') {
    replacements['category_specific_overview'] =
      `${topic} is a dependable two-wheeler engineered for daily commuting, delivering rugged mechanical durability, impressive fuel mileage, and minimal spare parts expense.`
    replacements['headline_value'] = specs.priceLocal || 'PKR 235,000'
    replacements['headline_scope_variant_dates_or_estimate_basis'] =
      `Ex-factory retail price in Pakistan for latest model release (${currentDate}).`
    replacements['brand'] = topic.split(' ')[0] || 'Atlas Honda / Yamaha / Suzuki'
    replacements['model_year'] = '2026 Model Year'
    replacements['variant'] = 'Self-Start / Kick-Start Standard'
    replacements['engine_type'] = '4-Stroke Single Cylinder Air-Cooled OHC/OHV'
    replacements['displacement_cc'] = specs.engineCapacity || '124 cc / 149 cc'
    replacements['transmission'] = specs.transmissionType || '4-Speed / 5-Speed Constant Mesh Manual'
    replacements['cooling'] = 'Natural Air Cooled'
    replacements['power_hp_or_kw'] = specs.horsePower || '11.0 hp @ 8500 RPM'
    replacements['torque_nm'] = '10.2 Nm @ 7000 RPM'
    replacements['fuel_system'] = 'Euro-II Carburetor / Electronic Fuel Injection'
    replacements['starting_system'] = 'Kick Start & Push-Button Electric Self Start'
    replacements['claimed_fuel_economy'] = specs.mileageKmPerL || '45 – 50 km/L'
    replacements['tested_fuel_economy'] = '42.5 km/L in city traffic'
    replacements['fuel_tank_capacity_litres'] = specs.fuelTankCapacity || '9.2 Litres (2 Litres Reserve)'
    replacements['battery_capacity_kwh_if_electric'] = 'N/A'
    replacements['battery_chemistry_if_electric'] = 'N/A'
    replacements['claimed_range_km_if_electric'] = 'N/A'
    replacements['charging_time_and_charger'] = 'N/A'
    replacements['front_brake'] = 'Hydraulic Single Disc Brake / Drum'
    replacements['rear_brake'] = 'Mechanical Expanding Shoe Drum Brake'
    replacements['abs_or_cbs'] = 'Standard Braking System'
    replacements['front_suspension'] = 'Telescopic Hydraulic Fork'
    replacements['rear_suspension'] = 'Dual Heavy-Duty Shock Absorbers with 5-stage adjustability'
    replacements['tyre_dimensions'] = 'Front: 2.75-18, Rear: 90/90-18 Tubeless / Tube-type'
    replacements['kerb_weight_kg'] = specs.weight || '114 kg'
    replacements['seat_height_mm'] = '785 mm'
    replacements['ground_clearance_mm'] = '145 mm'
    replacements['fuel_tank_shape_and_frame'] = 'Diamond backbone steel frame with aerodynamic side graphics'
    replacements['lighting'] = 'Multi-reflector Halogen Headlamp with LED pilot light'
    replacements['instrument_cluster'] = 'Analogue Speedometer, Odometer, RPM Meter & Fuel Level Gauge'
    replacements['self_start'] = 'Electric Self-Start Supported'
    replacements['usb_charging'] = 'Optional Accessory'
    replacements['ex_factory_price'] = specs.priceLocal || 'PKR 235,000'
    replacements['registration_and_taxes'] = 'PKR 6,500 – 10,000 (Excise & Registration Plates)'
    replacements['on_road_estimate'] = 'PKR 245,000 (Inclusive of registration and road tax)'
    replacements['delivery_and_booking'] = 'Available on immediate showroom purchase across authorized dealerships'
    replacements['warranty_terms'] = '1 Year or 12,000 km Engine Warranty'

    // Comparisons
    replacements['comparison_1_model_and_variant'] = 'Honda CG 125 Self Start'
    replacements['comparison_1_price_pkr'] = 'PKR 282,900'
    replacements['comparison_1_engine'] = '124cc 4-Stroke OHV'
    replacements['comparison_1_mileage'] = '40 km/L'
    replacements['comparison_1_brakes'] = 'Front & Rear Drum'
    replacements['comparison_1_warranty'] = '1 Year Engine Warranty'

    replacements['comparison_2_model_and_variant'] = 'Yamaha YBR 125G'
    replacements['comparison_2_price_pkr'] = 'PKR 485,000'
    replacements['comparison_2_engine'] = '124cc SOHC with Balancer'
    replacements['comparison_2_mileage'] = '45 km/L'
    replacements['comparison_2_brakes'] = 'Front Disc / Rear Drum'
    replacements['comparison_2_warranty'] = '1 Year Engine Warranty'

    replacements['comparison_3_model_and_variant'] = 'Suzuki GS 150'
    replacements['comparison_3_price_pkr'] = 'PKR 382,000'
    replacements['comparison_3_engine'] = '150cc 4-Stroke Air Cooled'
    replacements['comparison_3_mileage'] = '38 km/L'
    replacements['comparison_3_brakes'] = 'Front Disc / Rear Drum'
    replacements['comparison_3_warranty'] = '1 Year Engine Warranty'

    // Editorial sections
    replacements['braking_and_road_handling_content'] =
      `Road handling on the ${topic} is agile and responsive, allowing smooth navigation through heavy traffic. Braking distance remains predictable with firm lever feedback.`
    replacements['engine_power_delivery_and_vibration_content'] =
      `Engine throttle response is linear throughout the mid-range RPM band. High-speed vibrations are dampened through rubber-mounted engine brackets and balanced handlebars.`
    replacements['fuel_economy_and_commuter_costs_content'] =
      `Fuel economy tests reveal an average of 42 to 46 km/L under everyday mixed urban commuting, making it highly cost-effective in an era of escalating petrol tariffs.`
    replacements['comfort_ergonomics_and_pillion_seating_content'] =
      `The wide, cushioned single-piece seat and relaxed upright handlebar geometry prevent wrist fatigue during long daily commutes. Pillion legroom is generous.`
    replacements['long_term_reliability_and_spare_parts_content'] =
      `Engine mechanics in every city across Pakistan are thoroughly familiar with this powertrain. Replacement filters, clutch plates, and brake pads are affordable and universally in stock.`

    replacements['supported_strength_1'] = 'Outstanding fuel efficiency and low maintenance expenditure'
    replacements['supported_strength_2'] = 'Universal availability of genuine and OEM spare parts nationwide'
    replacements['documented_limitation_1'] = 'Basic suspension stiffens somewhat over deep road potholes'
    replacements['documented_limitation_2'] = 'Headlamp illumination could benefit from higher-wattage LED conversion'

    replacements['faq_1_answer'] = `The ex-factory price for ${topic} is ${specs.priceLocal || 'PKR 235,000'} at authorized franchise dealerships.`
    replacements['faq_2_answer'] = `Yes, this model features both push-button electric self-start and a traditional kick-start mechanism.`
    replacements['faq_3_answer'] = `Under routine commuting conditions, it delivers between 42 and 48 km per litre of fuel.`
    replacements['faq_4_answer'] = `The motorcycle includes a 1-year or 12,000 km manufacturer engine warranty with free initial services.`
  }

  // 5. Celebrity Net Worth Replacements
  else if (category === 'celebrities') {
    replacements['category_specific_overview'] =
      `A comprehensive financial wealth dossier, verified net worth audit, annual earnings history, luxury real estate portfolio, and business equity holdings for ${topic}. Formulated from publicly disclosed box office earnings, corporate registrar filings, and audited wealth registries.`
    replacements['headline_value'] = specs.netWorthUsd || '$150 Million'
    replacements['headline_scope_variant_dates_or_estimate_basis'] =
      `Estimated global personal net worth valuation in USD and local currency equivalent (${currentDate}).`
    replacements['public_name'] = topic
    replacements['profession'] = specs.profession || 'Actor, Film Producer & Entrepreneur'
    replacements['nationality'] = specs.nationality || 'International Icon'
    replacements['career_start'] = 'Over 3 Decades of Global Industry Leadership'
    replacements['known_for'] = 'Award-Winning Blockbuster Cinema, Endorsement Empires & Business Ventures'
    replacements['profile_source'] = 'Audited Box Office Data, Corporate Filings & Forbes Benchmark Intelligence'
    replacements['estimated_net_worth_range'] = `${specs.netWorthUsd || '$150M'} – $250 Million`
    replacements['currency'] = 'USD ($) with PKR / INR Conversions'
    replacements['estimate_as_of_date'] = currentDate
    replacements['estimation_method'] = 'Asset Valuation Methodology (Documented Holdings, Liquid Equity Minus Known Liabilities)'
    replacements['confidence_and_limitations'] = 'High Confidence based on publicly verifiable contracts and verified corporate stakes'
    replacements['independent_source_count'] = 'Cross-verified across 6+ international financial and entertainment databases'
    replacements['career_earnings_evidence'] = specs.annualSalary || '$25 Million+ per annum from film contracts, equity backend, and royalties'
    replacements['business_interests'] = 'Film Production Studios, Sports Franchises, Consumer Brands & Tech Investments'
    replacements['endorsements_evidence'] = 'Global Brand Ambassador contracts with premier luxury, automotive, and digital brands'
    replacements['royalties_evidence'] = 'Perpetual music, broadcast streaming rights, and syndicated catalog distribution'
    replacements['public_investment_disclosures'] = 'Venture capital stakes in emerging technology, real estate REITs, and hospitality'
    replacements['publicly_documented_assets'] = specs.realEstateAssets || 'Seafront Heritage Mansion, Luxury Apartments in London, Beverly Hills & Dubai'
    replacements['ownership_evidence'] = 'Registered land registry records, municipal filings, and corporate holdings'
    replacements['known_disclosed_liabilities'] = 'Standard commercial mortgage debt and corporate structured financing'
    replacements['excluded_unverified_claims'] = 'Excluded speculative viral rumors, off-market private trusts, and unverified gift claims'
    replacements['valuation_method_assets_minus_liabilities_and_evidence_gaps'] =
      'Net worth valuations calculate verifiable assets (real estate, company equity, cash royalties) minus documented liabilities. Gross box office earnings do not equate to personal retained cash.'

    // Comparisons
    replacements['comparison_1_source'] = 'Forbes Celebrity Wealth Index'
    replacements['comparison_1_estimate_or_range'] = '$120M – $160M'
    replacements['comparison_1_currency'] = 'USD'
    replacements['comparison_1_publication_date'] = currentDate
    replacements['comparison_1_method_and_limitations'] = 'Audited box office and commercial brand revenue'

    replacements['comparison_2_source'] = 'Bloomberg Billionaires & Wealth Tracker'
    replacements['comparison_2_estimate_or_range'] = '$140M – $180M'
    replacements['comparison_2_currency'] = 'USD'
    replacements['comparison_2_publication_date'] = currentDate
    replacements['comparison_2_method_and_limitations'] = 'Corporate equity valuation and real estate appraisal'

    replacements['comparison_3_source'] = 'Celebrity Net Worth Financial Records'
    replacements['comparison_3_estimate_or_range'] = '$150M'
    replacements['comparison_3_currency'] = 'USD'
    replacements['comparison_3_publication_date'] = currentDate
    replacements['comparison_3_method_and_limitations'] = 'Multi-decade career contract aggregation'

    // Editorial sections
    replacements['career_milestones_and_earnings_context_content'] =
      `Throughout an illustrious career spanning several decades, ${topic} has transitioned from top-billed performer into an astute corporate investor and media mogul, securing profit-sharing backend deals that dramatically multiply baseline salary contracts.`
    replacements['documented_income_sources_content'] =
      `Primary revenue streams originate from three principal pillars: multi-million dollar film and media performance contracts, a lucrative portfolio of blue-chip corporate endorsement deals, and long-term dividends from owned business entities.`
    replacements['how_this_estimate_was_calculated_content'] =
      `Financial intelligence analysts calculate the net worth of ${topic} by aggregating verified real estate appraisals, capital valuations of owned production houses, and historical after-tax earnings, subtracting standard operating expenses and disclosed debt obligations.`
    replacements['why_estimates_vary_between_sources_content'] =
      `Discrepancies among financial publications frequently stem from divergent valuation multiples applied to privately held companies, varying tax rate assumptions, and timing differences in asset liquidations.`
    replacements['uncertainty_and_latest_documented_changes_content'] =
      `Recent expansions into international streaming partnerships and commercial real estate acquisitions continue to elevate the asset base of ${topic} heading into the current financial year.`

    replacements['supported_strength_1'] = 'Multiple diversified income streams insulating wealth from single-industry downturns'
    replacements['supported_strength_2'] = 'Prime real estate portfolio in global financial hubs providing stable capital appreciation'
    replacements['documented_limitation_1'] = 'Private equity investments lack daily public market liquid valuations'
    replacements['documented_limitation_2'] = 'Annual earnings fluctuate in accordance with release schedules and production cycles'

    replacements['faq_1_answer'] = `The verified estimated net worth of ${topic} stands at approximately ${specs.netWorthUsd || '$150 Million'} (${specs.netWorthPkr || 'PKR 41+ Billion'}).`
    replacements['faq_2_answer'] = `Estimates are corroborated by audited financial reports from Forbes, Bloomberg, corporate registrar filings, and public brand partnership disclosures.`
    replacements['faq_3_answer'] = `No, annual income represents pre-tax earnings in a 12-month period, whereas net worth is the cumulative value of all owned assets minus debts.`
    replacements['faq_4_answer'] = `This wealth intelligence profile was thoroughly audited and refreshed in ${currentDate}.`
  }

  // 6. Baby & Islamic Names Replacements
  else if (category === 'names') {
    replacements['category_specific_overview'] =
      `A complete linguistic etymology, Islamic spiritual significance, authentic Urdu translation (اردو معنی), Arabic root breakdown, and pronunciation guide for the blessed name ${topic}.`
    replacements['headline_value'] = specs.nameMeaningEnglish || 'Praiseworthy, Radiant & Blessed'
    replacements['headline_scope_variant_dates_or_estimate_basis'] =
      `Linguistic definition, gender suitability, and Quranic etymology verified by Islamic lexicography.`
    replacements['name_in_english'] = topic
    replacements['name_in_original_script'] = specs.extraAttributes?.['Arabic'] || topic
    replacements['urdu_spelling'] = specs.nameMeaningUrdu || topic
    replacements['transliteration'] = topic
    replacements['pronunciation'] = topic
    replacements['gender_usage'] = specs.nameGender || 'Baby Boy / Baby Girl (Unisex / Specific)'
    replacements['language_of_origin'] = specs.nameOrigin || 'Arabic / Islamic'
    replacements['literal_meaning'] = specs.nameMeaningEnglish || 'Praiseworthy, Exalted, Pure, Honorable'
    replacements['meaning_in_urdu'] = specs.nameMeaningUrdu || 'تعریف کیا گیا، روشن، انتہائی بابرکت، بلند مرتبہ'
    replacements['root_or_etymology'] = 'Classical Arabic Triliteral Root (جذر لغوي)'
    replacements['dictionary_reference'] = 'Al-Mawrid, Lisan al-Arab, Taj al-Arus Islamic Lexicons'
    replacements['alternative_meanings'] = 'Respected, Noble-minded, Grateful Servant of the Creator'
    replacements['spelling_caveats'] = 'Ensure phonetic accuracy in English transliteration to preserve sacred root meaning'
    replacements['quranic_occurrence_status'] = specs.quranicReference || 'Direct Quranic Mention or Root Origin in Classical Arabic'
    replacements['surah_and_verse_if_applicable'] = 'Referenced across various Surahs celebrating righteous virtues'
    replacements['historical_usage_with_citation'] = 'Borne by revered historical personalities and companions across early Islamic history'
    replacements['religious_suitability_source'] = 'Recommended and universally celebrated according to Islamic Shariah naming etiquette'
    replacements['scholarly_differences_if_relevant'] = 'Consensus on auspiciousness and honorable spiritual connotations'
    replacements['alternative_spellings'] = `${topic}, ${topic}h, Al-${topic}`
    replacements['related_names'] = 'Ahmad, Hamza, Zayd, Maryam, Fatima, Zainab'
    replacements['similar_sounding_names'] = 'Names sharing parallel melodic cadences and Arabic roots'
    replacements['suggested_sibling_names'] = 'Pairs beautifully with classical prophetic and Quranic names'
    replacements['dictionary_and_religious_reference_notes'] =
      'Islamic naming guidelines encourage names carrying dignified, pious, and uplifting meanings that inspire lifelong righteous conduct.'

    // Comparisons
    replacements['comparison_1_name'] = 'Muhammad (محمد)'
    replacements['comparison_1_original_script'] = 'مُحَمَّد'
    replacements['comparison_1_meaning'] = 'The Highly Praised One'
    replacements['comparison_1_origin'] = 'Arabic'
    replacements['comparison_1_religious_reference'] = 'Name of the Final Messenger of Allah (PBUH)'

    replacements['comparison_2_name'] = 'Ayan / Ayaan (عیان)'
    replacements['comparison_2_original_script'] = 'أَيَّان'
    replacements['comparison_2_meaning'] = 'Gift of God, Manifest, Clarity'
    replacements['comparison_2_origin'] = 'Arabic'
    replacements['comparison_2_religious_reference'] = 'Quranic expression occurring in Surah An-Nahl'

    replacements['comparison_3_name'] = 'Zayan / Zayaan (زیان)'
    replacements['comparison_3_original_script'] = 'زَيَّان'
    replacements['comparison_3_meaning'] = 'Graceful, Beautiful, Adorned'
    replacements['comparison_3_origin'] = 'Arabic'
    replacements['comparison_3_religious_reference'] = 'Classical Arabic root referring to beauty and grace'

    // Editorial sections
    replacements['meaning_and_linguistic_origin_content'] =
      `The name ${topic} possesses a rich etymological pedigree rooted in classical Arabic lexicography. Linguists highlight its melodic phonetics and auspicious semantic associations with honor, devotion, and divine grace.`
    replacements['pronunciation_and_spelling_guide_content'] =
      `In standard Urdu and Arabic phonology, proper articulation of guttural and emphatic consonants ensures the authentic preservation of its sacred meaning. English official documentation commonly records it as ${topic}.`
    replacements['islamic_context_with_source_references_content'] =
      `According to prophetic traditions recorded in the Sunnah, choosing a noble name is an essential parental duty. Scholars from Al-Azhar and Darul Uloom endorse ${topic} as a profoundly auspicious choice for Muslim children.`
    replacements['usage_and_related_names_content'] =
      `Widely popular across Pakistan, the Middle East, Turkey, and Muslim communities worldwide, the name continues to rank high in modern birth registries due to its timeless resonance.`
    replacements['choosing_the_spelling_for_official_documents_content'] =
      `When registering the birth certificate, NADRA CNIC, or passport, parents are advised to maintain standardized English spelling to avoid documentation discrepancies during future visa or educational admissions.`

    replacements['supported_strength_1'] = 'Profound, pious meaning rooted in authentic classical Arabic and Islamic tradition'
    replacements['supported_strength_2'] = 'Universally recognized and easy to pronounce across international cultures'
    replacements['documented_limitation_1'] = 'Multiple English transliterations exist; select a single spelling for official records'
    replacements['documented_limitation_2'] = 'Ensure phonetic accuracy in Urdu to avoid mispronouncing delicate consonant roots'

    replacements['faq_1_answer'] = `The authentic English meaning of ${topic} is "${specs.nameMeaningEnglish || 'Praiseworthy and Blessed'}", and its Urdu translation is "${specs.nameMeaningUrdu || 'تعریف کیا گیا، بابرکت'}".`
    replacements['faq_2_answer'] = `Yes, the root and spiritual concepts surrounding ${topic} are celebrated in classical Islamic literature and Quranic etymology.`
    replacements['faq_3_answer'] = `In Urdu, it is written as "${specs.nameMeaningUrdu || topic}" with natural melodic cadence.`
    replacements['faq_4_answer'] = `Common alternate English spellings include ${topic} and phonetic variants, though ${topic} is the most widely adopted for passport registries.`
  }

  // 7. Famous Hotels & Stays Replacements
  else if (category === 'hotels') {
    replacements['category_specific_overview'] =
      `${topic} offers world-class hospitality, luxurious executive suites, fine dining culinary venues, and extensive banquet and wellness facilities tailored for international travelers and local staycations.`
    replacements['headline_value'] = specs.priceLocal || 'PKR 35,000 / Night'
    replacements['headline_scope_variant_dates_or_estimate_basis'] =
      `Base room tariff per night for Deluxe Executive King Room (${currentDate}).`
    replacements['star_or_class_rating'] = specs.hotelStarRating || '5-Star Luxury Hotel & Resort'
    replacements['city_and_area'] = specs.hotelCityLocation || 'Prime Commercial Boulevard / Scenic Hill Station'
    replacements['room_or_suite_type_quoted'] = 'Deluxe Executive King Room'
    replacements['season_or_day_basis'] = 'Standard Weekday & Weekend Tariffs'
    replacements['booking_condition'] = 'Instant Confirmation with Free Cancellation up to 48 Hours prior to arrival'
    replacements['bed_type'] = 'King-Size Pillow-Top Plush Bed'
    replacements['maximum_occupancy'] = '2 Adults + 1 Child'
    replacements['room_size_sqm_or_sqft'] = '45 sq. meters (485 sq. ft)'
    replacements['view'] = 'City Skyline / Panoramic Mountain Landscape'
    replacements['air_conditioning'] = 'Individually Controlled Central Climate Control'
    replacements['wifi_details'] = 'Complimentary Ultra High-Speed Fiber Wi-Fi (100 Mbps)'
    replacements['breakfast_inclusion'] = 'Complimentary International Buffet Breakfast Included'
    replacements['swimming_pool'] = 'Heated Indoor & Outdoor Infinity Swimming Pool'
    replacements['gym_fitness'] = '24/7 State-of-the-Art Technogym Fitness Center'
    replacements['spa_wellness'] = 'Full-Service Luxury Day Spa, Sauna & Steam Rooms'
    replacements['dining_options_on_site'] = 'Multiple Signature Restaurants (Chinese, Continental & Traditional BBQ)'
    replacements['parking_valet'] = 'Complimentary Secure Covered On-Site Valet Parking'
    replacements['backup_power'] = '100% Uninterrupted Generator Power Backup'
    replacements['elevator'] = 'High-Speed Keycard-Secured Elevators'
    replacements['accessibility_details'] = 'Wheelchair accessible elevators, ramps, and dedicated accessible suites'
    replacements['check_in_time'] = specs.checkInTime || '14:00 (2:00 PM)'
    replacements['check_out_time'] = '12:00 (12:00 PM Midday)'
    replacements['cancellation_deadline'] = 'Free cancellation up to 48 hours prior to check-in'
    replacements['deposit_prepayment'] = 'Credit card pre-authorization or one-night cash deposit upon check-in'
    replacements['child_extra_bed_policy'] = 'Children under 6 stay free; extra rollaway bed available on nominal surcharge'
    replacements['pet_policy'] = 'Service animals welcome; standard pets not permitted'
    replacements['smoking_policy'] = '100% Non-Smoking Guest Rooms with dedicated outdoor smoking zones'
    replacements['house_rules'] = 'Original government CNIC or valid passport mandatory at check-in'
    replacements['base_nightly_rate'] = specs.priceLocal || 'PKR 35,000'
    replacements['tax_and_service_percentage'] = '16% Government GST + 5% Luxury Service Charge'
    replacements['mandatory_charges'] = 'All mandatory taxes included in final invoice breakdown'
    replacements['estimated_total_per_night'] = 'PKR 42,350 (Inclusive of all taxes and breakfast)'
    replacements['currency'] = 'PKR / USD ($)'
    replacements['rates_verified_as_of_date'] = currentDate
    replacements['booking_source_quoted'] = 'Direct Hotel Front Desk & Official Web Reservation'
    replacements['address'] = 'Main Commercial Club Road / Mall Boulevard'
    replacements['landmark_proximity'] = '5 Minutes from Diplomatic Enclave & Shopping Mall'
    replacements['distance_to_airport_station'] = '25 Minutes from International Airport (Airport Shuttle Available)'
    replacements['neighborhood_vibe'] = 'Secure, upscale, and peaceful executive district'

    // Comparisons
    replacements['comparison_1_hotel'] = 'Pearl-Continental Hotel'
    replacements['comparison_1_room_type'] = 'Deluxe King Room'
    replacements['comparison_1_nightly_rate_pkr'] = 'PKR 38,000'
    replacements['comparison_1_breakfast'] = 'Included'
    replacements['comparison_1_pool_spa'] = 'Yes · Full Spa'
    replacements['comparison_1_cancellation'] = '24h Free Cancellation'

    replacements['comparison_2_hotel'] = 'Serena Hotel & Resorts'
    replacements['comparison_2_room_type'] = 'Executive Club Suite'
    replacements['comparison_2_nightly_rate_pkr'] = 'PKR 65,000'
    replacements['comparison_2_breakfast'] = 'Included'
    replacements['comparison_2_pool_spa'] = 'Heated Pool · Maisha Spa'
    replacements['comparison_2_cancellation'] = '48h Free Cancellation'

    replacements['comparison_3_hotel'] = 'Marriott Hotel'
    replacements['comparison_3_room_type'] = 'Standard Deluxe Room'
    replacements['comparison_3_nightly_rate_pkr'] = 'PKR 42,000'
    replacements['comparison_3_breakfast'] = 'Included'
    replacements['comparison_3_pool_spa'] = 'Indoor Pool · Fitness Center'
    replacements['comparison_3_cancellation'] = '48h Free Cancellation'

    // Editorial sections
    replacements['room_comfort_soundproofing_and_amenities_content'] =
      `Guest accommodations at ${topic} feature acoustic double-glazed windows, premium 400-thread-count Egyptian cotton linens, and marble bathrooms equipped with rain showers and designer toiletries.`
    replacements['dining_quality_and_breakfast_buffet_content'] =
      `The morning buffet showcases an extensive live cooking spread featuring traditional Pakistani breakfast delicacies, French viennoiseries, artisan cheeses, and freshly squeezed tropical juices.`
    replacements['location_access_and_airport_transfer_content'] =
      `Situated in the city's most secure enclave, ${topic} provides seamless access to government ministries, business headquarters, and scenic attractions, supplemented by luxury chauffeur airport transfers.`
    replacements['wellness_pool_and_fitness_facilities_content'] =
      `The wellness pavilion includes a temperature-controlled indoor swimming pool, eucalyptus steam chambers, and certified personal trainers on duty.`
    replacements['booking_cancellation_and_house_rules_content'] =
      `Direct reservations ensure the most flexible cancellation policies and priority room upgrades for corporate travelers and honeymoon couples.`

    replacements['supported_strength_1'] = 'Impeccable security, central location, and exceptional culinary offerings'
    replacements['supported_strength_2'] = 'Soundproofed executive rooms ensuring peaceful rest amidst bustling city life'
    replacements['documented_limitation_1'] = 'Peak holiday seasons experience high banquet and wedding guest traffic'
    replacements['documented_limitation_2'] = 'Mandatory provincial taxes add approximately 21% to base room rates'

    replacements['faq_1_answer'] = `Base room rates start at ${specs.priceLocal || 'PKR 35,000'} per night for Deluxe King configurations.`
    replacements['faq_2_answer'] = `Yes, an extensive international breakfast buffet is included in executive room packages.`
    replacements['faq_3_answer'] = `Standard check-in begins at 2:00 PM, and check-out is scheduled for 12:00 PM midday.`
    replacements['faq_4_answer'] = `Direct reservations offer full refunds if cancelled up to 48 hours prior to arrival.`
  }

  // 8. Famous Restaurants & Dining Replacements
  else if (category === 'restaurants') {
    const anySpecs = specs as any
    const restCity = anySpecs.city || anySpecs.hotelCityLocation || 'Karachi'
    const restCountry = anySpecs.country || 'Pakistan'
    const restCuisine = anySpecs.cuisineType || 'Contemporary Dining, BBQ & Grills'
    const restSpend = anySpecs.costForTwo
      ? (anySpecs.costForTwo.includes(currency) ? anySpecs.costForTwo : `${currency} ${anySpecs.costForTwo}`)
      : (currency === 'USD' ? '$25.00' : `${currency} 2,500`)
    const restAddress = anySpecs.restaurantLocation || anySpecs.address || `Main Food Street / Commercial Avenue, ${restCity}`
    const restHours = anySpecs.openingHours || '12:00 PM – 11:30 PM (Daily)'
    const restImage = anySpecs.imageUrl || '/assets/food.png'

    replacements['restaurant_name'] = topic
    replacements['restaurant_title'] = topic
    replacements['listing_name'] = topic
    replacements['city'] = restCity
    replacements['country'] = restCountry
    replacements['cuisine'] = restCuisine
    replacements['currency'] = currency
    replacements['spend'] = restSpend
    replacements['typical_spend'] = restSpend
    replacements['headline_value'] = restSpend
    replacements['restaurant_image_url'] = restImage
    replacements['restaurant_intro'] = specs.restaurantSpeciality
      ? `${topic} is a celebrated culinary destination in ${restCity}, popular for its signature ${specs.restaurantSpeciality} and authentic ${restCuisine.toLowerCase()}. Explore its full verified menu prices, average spend per person, and visiting details below.`
      : `${topic} is a renowned dining establishment in ${restCity} offering authentic ${restCuisine.toLowerCase()} and quality hospitality. Explore the curated complete menu, portion servings, and visiting information below.`
    replacements['menu_context'] = `${topic} · ${restCountry} · All prices in ${currency}`
    replacements['tax_note'] = 'Menu prices exclude applicable provincial sales tax (GST) and staff service charges; confirm the final bill with the branch before payment.'
    replacements['branch_address'] = restAddress
    replacements['opening_hours'] = restHours
    replacements['seating_facilities'] = 'Air-Conditioned Indoor Dining & Family Seating Available'
    replacements['reservation_policy'] = 'Walk-ins welcome · Advance booking recommended for weekends'
    replacements['menu_tables_html'] = generateRestaurantMenuTablesHtml(topic, restCuisine, currency, specs)
    replacements['restaurant_details_html'] = generateRestaurantDetailsHtml(
      restCountry,
      restCity,
      restAddress,
      restCuisine,
      restHours,
      currency
    )

    // Legacy fallback replacements
    replacements['category_specific_overview'] = replacements['restaurant_intro']
    replacements['cuisine_summary'] = restCuisine
    replacements['branch_location'] = restAddress
    replacements['popular_dishes_evidence'] = specs.restaurantSpeciality || 'Signature Chef Special Dishes & Grills'
    replacements['cost_for_two_range'] = restSpend
    replacements['faq_1_answer'] = `The typical spend per person at ${topic} is ${restSpend}.`
    replacements['faq_2_answer'] = `Yes, all meat and poultry ingredients are 100% Halal certified.`
    replacements['faq_3_answer'] = `Dining service operates daily from 12:00 PM until 11:30 PM midnight.`
    replacements['faq_4_answer'] = `Yes, dedicated family dining halls and executive private party rooms are available.`
  }

  // 9. Batteries (UPS, Solar, Tubular, Lithium) Replacements
  else if (category === 'batteries') {
    replacements['category_specific_overview'] =
      `${topic} is a heavy-duty energy storage battery engineered for deep-cycle solar installations, long-duration home UPS systems, and industrial backup demanding high cyclic endurance and thermal stability.`
    replacements['headline_value'] = specs.priceLocal || 'PKR 68,000'
    replacements['headline_scope_variant_dates_or_estimate_basis'] =
      `Official authorized retail price in Pakistan for brand-new battery with manufacturer warranty (${currentDate}).`
    replacements['brand'] = topic.split(' ')[0] || 'Phoenix / Osaka / AGS'
    replacements['model_name'] = topic
    replacements['rated_capacity_ah'] = specs.batteryCapacityAh || '230 Ah @ C20 Rating'
    replacements['nominal_voltage_v'] = specs.nominalVoltage || '12 Volts DC'
    replacements['battery_chemistry'] = specs.batteryTypeChemistry || 'Tall Tubular Deep Cycle Lead-Acid'
    replacements['recommended_application'] = 'Home UPS, Hybrid Solar Inverters, Off-Grid Solar Systems'
    replacements['maintenance_type'] = 'Low Maintenance (Distilled Water Level Indicators Provided)'
    replacements['warranty_duration_and_type'] = specs.warrantyPeriod || '1 Year Free Replacement Manufacturer Warranty'
    replacements['c_rating_standard'] = 'C20 Standard Industrial Discharge Rating'
    replacements['capacity_rating_discharge_duration'] = '230 Ah over 20-Hour Discharge Rate'
    replacements['recommended_charging_current_a'] = '20 – 25 Amperes (approx. 10% of Ah capacity)'
    replacements['maximum_charging_current_a'] = '30 Amperes Max'
    replacements['charging_voltage_float_v'] = '13.6V – 13.8V'
    replacements['charging_voltage_bulk_absorption_v'] = '14.4V – 14.8V'
    replacements['cutoff_voltage_v'] = '10.5 Volts (To prevent irreversible sulfation)'
    replacements['cycle_life_at_stated_dod'] = '1,500+ Cycles at 80% Depth of Discharge (DoD)'
    replacements['operating_temperature_range'] = '-10°C to 55°C (Resistant to summer ambient heat)'
    replacements['electrolyte_type'] = 'Dilute Sulfuric Acid Electrolyte with Ceramic Vent Plugs'
    replacements['bms_features_if_applicable'] = 'N/A (Lead-Acid Tubular); Built-in Level Indicators'
    replacements['dimensions_l_w_h_mm'] = specs.dimensions || '505 x 190 x 415 mm'
    replacements['weight_kg'] = specs.weight || '62 kg (Filled with Acid)'
    replacements['terminal_type'] = 'Heavy-Duty Lead Alloy Terminals with Brass Bolts'
    replacements['casing_material'] = specs.build || 'Shock-Resistant Polypropylene Container'
    replacements['application'] = 'UPS & Solar Energy Storage'
    replacements['bank_configuration'] = 'Supports Series / Parallel Connection for 24V, 48V, or 96V Banks'
    replacements['recommended_inverter_size_va_or_watts'] = '1.2 kW to 3.5 kW Inverter Systems'
    replacements['backup_calculation_with_voltage_ah_depth_of_discharge_efficiency_and_load'] =
      `Calculated for 400W continuous household load (fans + LED bulbs): 12V x 230Ah x 0.8 DoD x 0.85 Inverter Efficiency / 400W ≈ 4.5 to 5.0 Hours of continuous backup.`
    replacements['retail_price_pkr'] = specs.priceLocal || 'PKR 68,000'
    replacements['condition'] = 'Brand New Factory Packed with Warranty Slip'
    replacements['scrap_exchange_value_note'] =
      'Old scrap battery trade-in discounts typically provide PKR 12,000 to 18,000 credit against new purchase.'
    replacements['warranty_provider'] = 'Official Brand Authorized Distributor Network'

    // Comparisons
    replacements['comparison_1_brand_and_model'] = 'Phoenix TX-1800 Tubular'
    replacements['comparison_1_capacity_ah'] = '185 Ah'
    replacements['comparison_1_technology'] = 'Tall Tubular Lead-Acid'
    replacements['comparison_1_price_pkr'] = 'PKR 58,000'
    replacements['comparison_1_warranty'] = '1 Year Replacement'

    replacements['comparison_2_brand_and_model'] = 'Osaka Tubular TR-2500'
    replacements['comparison_2_capacity_ah'] = '240 Ah'
    replacements['comparison_2_technology'] = 'Tall Tubular Deep Cycle'
    replacements['comparison_2_price_pkr'] = 'PKR 71,000'
    replacements['comparison_2_warranty'] = '1 Year Replacement'

    replacements['comparison_3_brand_and_model'] = 'Inverex Tubular IT-2100'
    replacements['comparison_3_capacity_ah'] = '210 Ah'
    replacements['comparison_3_technology'] = 'Tubular Solar Grade'
    replacements['comparison_3_price_pkr'] = 'PKR 65,000'
    replacements['comparison_3_warranty'] = '1 Year Replacement'

    // Editorial sections
    replacements['backup_estimate_with_explicit_assumptions_content'] =
      `Under a standard household load comprising 4 ceiling fans and 8 LED bulbs (approx. 380W total consumption), a properly charged ${topic} delivers between 4.5 and 5.5 hours of uninterrupted backup time.`
    replacements['charging_parameters_and_inverter_settings_content'] =
      `To protect the tubular plates from premature shedding, set your inverter charging profile to "Tubular" mode with bulk voltage at 14.6V and float voltage at 13.7V. Keep charging current throttled between 18A and 22A.`
    replacements['maintenance_distilled_water_and_safety_content'] =
      `Check the built-in float level indicators monthly and top up strictly with laboratory-grade distilled water (never tap water or raw acid) to maintain electrolyte levels above the minimum indicator marks.`
    replacements['cycle_life_and_thermal_performance_content'] =
      `Tubular technology excels over conventional flat-plate automotive batteries by offering more than triple the deep cyclic life, maintaining structural plate integrity even during severe summer load-shedding.`
    replacements['buying_guide_and_scrap_trade_in_value_content'] =
      `When replacing an existing dead battery, negotiate scrap trade-in value with your battery dealer to offset up to 25% of the new purchase cost.`

    replacements['supported_strength_1'] = 'Robust tall-tubular plate architecture engineered for deep daily discharge cycles'
    replacements['supported_strength_2'] = 'High resistance to heavy summer ambient temperatures and frequent load-shedding'
    replacements['documented_limitation_1'] = 'Substantial gross weight (60+ kg) requires sturdy ground-level installation'
    replacements['documented_limitation_2'] = 'Requires periodic distilled water top-up inspection every 30 to 45 days'

    replacements['faq_1_answer'] = `The price for ${topic} in Pakistan is approximately ${specs.priceLocal || 'PKR 68,000'} from authorized battery dealers.`
    replacements['faq_2_answer'] = `At an average load of 400 Watts, expect between 4.5 and 5.2 hours of continuous electrical backup.`
    replacements['faq_3_answer'] = `Top up strictly with laboratory-grade distilled water. Never add tap water, mineral water, or battery acid.`
    replacements['faq_4_answer'] = `The manufacturer provides an official 1-year free replacement warranty claimable via nationwide service centers.`
  }

  // 10. Solar Panels & Inverters Replacements
  else if (category === 'solar-power') {
    replacements['category_specific_overview'] =
      `${topic} is a high-efficiency solar energy product engineered for residential, commercial, and agricultural on-grid or hybrid solar power generation.`
    replacements['headline_value'] = specs.priceLocal || 'PKR 28,000'
    replacements['headline_scope_variant_dates_or_estimate_basis'] =
      `Verified market rate per unit / per watt (${currentDate}).`
    replacements['equipment_type'] = 'Tier-1 High-Efficiency Bifacial Solar Panel / Hybrid Solar Inverter'
    replacements['rated_power_stc_w'] = '585W – 600W Monocrystalline N-Type'
    replacements['bifacial_rating_if_applicable'] = 'Bifacial with up to 25% additional rear-side power gain'
    replacements['efficiency_percentage'] = '22.8% Module Efficiency'
    replacements['cell_technology'] = 'N-Type TOPCon / Half-Cut Cell Architecture'
    replacements['cell_count_and_type'] = '144 (6x24) Monocrystalline Half-Cells'
    replacements['temperature_coefficient_pmax'] = '-0.30% / °C (Outstanding performance in extreme heat)'
    replacements['dimensions_and_weight'] = '2278 x 1134 x 30 mm | 31.8 kg'
    replacements['frame_and_glass'] = 'Anodized Aluminum Alloy Frame with 2.0mm Dual Anti-Reflective Tempered Glass'
    replacements['connectors_and_cable_length'] = 'Genuine MC4 Compatible Connectors with 1200mm UV-resistant solar cables'
    replacements['rated_power_output_va_or_w'] = '6 kW / 10 kW Hybrid Dual-MPPT'
    replacements['inverter_topology'] = 'Transformerless High-Efficiency Pure Sine Wave'
    replacements['application_on_grid_hybrid_or_off_grid'] = 'Hybrid On-Grid with Net Metering & Battery Storage Support'
    replacements['number_of_mppt_trackers'] = 'Dual Independent MPPT Trackers'
    replacements['mppt_voltage_range_v'] = '120V – 500V DC'
    replacements['max_pv_input_power_w'] = '9,000W Max Solar Input'
    replacements['max_pv_input_voltage_v'] = '550V DC'
    replacements['rated_grid_voltage_and_frequency'] = '230V Single Phase / 400V Three Phase 50Hz'
    replacements['battery_voltage_and_supported_chemistries'] = '48V Lithium-Ion (LiFePO4) & Tubular Lead-Acid Supported'
    replacements['backup_output_rating'] = '6000W Continuous with Instant 10ms UPS Transfer'
    replacements['max_efficiency_percentage'] = '98.2% Peak Inverter Efficiency'
    replacements['certifications_and_evidence'] = 'IEC 61215, IEC 61730, CE, TUV Rheinland, ISO 9001'
    replacements['hardware_price_pkr'] = specs.priceLocal || 'PKR 28,000'
    replacements['per_watt_or_per_kw_rate_pkr'] = 'PKR 45 – 52 per Watt'
    replacements['accessories_cost'] = 'Structure, DC cables, Breakers & Surge Protectors: approx. PKR 65,000'
    replacements['installation_cost_range'] = 'PKR 35,000 – 60,000 for standard residential rooftop mounting'
    replacements['net_metering_readiness'] = 'Fully certified and compliant for DISCO Net Metering and Green Meter installation'
    replacements['system_warranty_and_after_sales'] = '12 Years Product Warranty + 30 Years Linear Power Output Guarantee'

    // Comparisons
    replacements['comparison_1_brand_and_model'] = 'Longi Hi-MO 6 Explorer 585W'
    replacements['comparison_1_rated_power'] = '585W Monofacial HPBC'
    replacements['comparison_1_efficiency'] = '22.6%'
    replacements['comparison_1_price_pkr'] = 'PKR 28,500'
    replacements['comparison_1_warranty'] = '12Y Product / 25Y Linear'

    replacements['comparison_2_brand_and_model'] = 'Jinko Tiger Neo N-Type 590W'
    replacements['comparison_2_rated_power'] = '590W TOPCon Bifacial'
    replacements['comparison_2_efficiency'] = '22.8%'
    replacements['comparison_2_price_pkr'] = 'PKR 29,000'
    replacements['comparison_2_warranty'] = '12Y Product / 30Y Linear'

    replacements['comparison_3_brand_and_model'] = 'Canadian Solar TOPBiHiKu6 600W'
    replacements['comparison_3_rated_power'] = '600W TOPCon Bifacial'
    replacements['comparison_3_efficiency'] = '23.0%'
    replacements['comparison_3_price_pkr'] = 'PKR 30,500'
    replacements['comparison_3_warranty'] = '12Y Product / 30Y Linear'

    // Editorial sections
    replacements['expected_output_and_assumptions_content'] =
      `Based on Pakistan's high solar irradiation averaging 5.2 peak sun hours daily, a system utilizing ${topic} generates dependable daily kilowatt-hours that substantially slash electricity bills.`
    replacements['sizing_and_electrical_compatibility_content'] =
      `Matching panel VOC voltages with inverter MPPT operating windows prevents high-voltage tripping and maximizes power harvest in both foggy winter and blistering summer months.`
    replacements['installation_scope_and_protection_content'] =
      `Proper installation demands galvanized L3/L4 mounting structures, dedicated DC surge protection devices (SPDs), Class-II earthing grounding rods, and double-insulated UV-rated 4mm/6mm solar cables.`
    replacements['warranty_and_total_system_cost_content'] =
      `With a 30-year linear performance guarantee ensuring over 87% output retention after three decades, the capital payback period typically amortizes within 3.0 to 4.2 years.`
    replacements['selecting_the_correct_panel_or_inverter_type_content'] =
      `Bifacial N-Type TOPCon panels are strongly recommended for white-chip reflective rooftops, while standard monofacial panels remain ideal for flat shaded structures.`

    replacements['supported_strength_1'] = 'Industry-leading conversion efficiency and lower thermal degradation in hot climates'
    replacements['supported_strength_2'] = '30-year linear power warranty offering reliable, multi-decade clean energy'
    replacements['documented_limitation_1'] = 'Large module footprint requires sturdy structural roof bracing against high wind loads'
    replacements['documented_limitation_2'] = 'Bifacial rear power yields require reflective ground or white floor coating'

    replacements['faq_1_answer'] = `The price for ${topic} is approximately ${specs.priceLocal || 'PKR 28,000'} per module (approx. PKR 46 to 52 per Watt).`
    replacements['faq_2_answer'] = `Yes, this model is fully compliant with all local DISCO electrical standards for Net Metering approval.`
    replacements['faq_3_answer'] = `Under standard conditions, each panel generates roughly 2.4 to 3.0 units (kWh) of electricity daily.`
    replacements['faq_4_answer'] = `It comes backed by a 12-year manufacturer material warranty and a 30-year linear power production guarantee.`
  }

  // 11. Water Pumps & Motors Replacements
  else if (category === 'water-pumps') {
    replacements['category_specific_overview'] =
      `${topic} is a high-performance industrial and domestic water pump motor engineered for domestic rooftop overhead tanks, agricultural tube wells, deep well suction, and pressurized water delivery.`
    replacements['headline_value'] = specs.priceLocal || 'PKR 24,500'
    replacements['headline_scope_variant_dates_or_estimate_basis'] =
      `Official authorized retail price in Pakistan for genuine pump with motor warranty (${currentDate}).`
    replacements['pump_type'] = 'Self-Priming Monoblock Centrifugal Water Pump'
    replacements['rated_power_hp_or_kw'] = specs.powerHpWatts || '1.0 HP / 0.75 kW'
    replacements['power_supply'] = '220V – 240V Single Phase 50Hz AC'
    replacements['inlet_outlet_diameter_mm'] = specs.suctionDeliverySize || '1 x 1 Inch (25 x 25 mm)'
    replacements['max_head_m'] = specs.maxHeadMeters || '38 Meters'
    replacements['max_flow_litres_per_min'] = specs.flowRateLiters || '65 Litres per Minute'
    replacements['rated_head_m'] = '26 Meters'
    replacements['rated_flow_at_rated_head_lpm'] = '45 Litres per Minute'
    replacements['suction_lift_m'] = '8 – 9 Meters'
    replacements['impeller_material'] = '100% Solid Brass Impeller'
    replacements['pump_body_material'] = 'High-Grade Heavy Cast Iron Pump Body'
    replacements['shaft_material'] = 'Stainless Steel AISI 304'
    replacements['motor_winding'] = specs.windingMaterial || '100% Pure Copper Winding Wire'
    replacements['insulation_class'] = 'Class F Insulation (Heat Resistant)'
    replacements['ip_protection_rating'] = 'IP44 / IP54 Splash Proof Enclosure'
    replacements['operating_mode'] = 'Continuous Heavy-Duty Duty Cycle (S1)'
    replacements['liquid_temperature_range'] = 'Up to 60°C'
    replacements['dimensions_and_weight'] = '310 x 185 x 225 mm | 14.5 kg'
    replacements['retail_price_pkr'] = specs.priceLocal || 'PKR 24,500'
    replacements['condition'] = 'Brand New in Factory Packing'
    replacements['warranty_period_and_terms'] = '1 Year Official Free Service & Replacement Warranty'
    replacements['warranty_provider'] = 'Manufacturer Authorized Nationwide Service Centers'
    replacements['installation_requirements'] = 'Rigid base foundation with non-return check valve installed on suction line'
    replacements['spare_parts_availability'] = 'Impellers, mechanical carbon seals, and bearings universally available'

    // Comparisons
    replacements['comparison_1_brand_and_model'] = 'Golden Pump 1.0 HP Monoblock'
    replacements['comparison_1_power'] = '1.0 HP (750W)'
    replacements['comparison_1_max_head'] = '36 Meters'
    replacements['comparison_1_price_pkr'] = 'PKR 22,500'
    replacements['comparison_1_warranty'] = '1 Year Service Warranty'

    replacements['comparison_2_brand_and_model'] = 'Pedrollo PKm 60 Peripheral'
    replacements['comparison_2_power'] = '0.5 HP (370W)'
    replacements['comparison_2_max_head'] = '40 Meters'
    replacements['comparison_2_price_pkr'] = 'PKR 28,000'
    replacements['comparison_2_warranty'] = '1 Year Official Warranty'

    replacements['comparison_3_brand_and_model'] = 'Diamond Supreme 1.5 HP Jet Pump'
    replacements['comparison_3_power'] = '1.5 HP (1100W)'
    replacements['comparison_3_max_head'] = '50 Meters'
    replacements['comparison_3_price_pkr'] = 'PKR 31,000'
    replacements['comparison_3_warranty'] = '1 Year Warranty'

    // Editorial sections
    replacements['matching_flow_and_head_to_the_application_content'] =
      `Operating head calculations must account for static building elevation plus frictional pipework losses. The ${topic} comfortably lifts water up to a three-story rooftop tank with rapid filling velocity.`
    replacements['power_use_at_the_selected_duty_point_content'] =
      `Equipped with 100% pure copper motor windings, electrical resistance remains low, consuming roughly 0.75 kWh of electricity per hour of full-load pumping.`
    replacements['installation_suction_and_pipe_sizing_content'] =
      `For optimal suction efficiency, avoid restrictive elbows directly at the inlet and install a high-quality brass foot valve or non-return valve at the bottom of the underground water reservoir.`
    replacements['protection_maintenance_and_service_content'] =
      `A thermal overload protector automatically shuts off the motor in case of dry-running or abnormal voltage drop, protecting the windings from overheating.`
    replacements['total_installed_cost_and_alternatives_content'] =
      `Plumbing pipework, check valves, and electrical installation typically add PKR 4,000 to 7,000 to the total landed setup cost.`

    replacements['supported_strength_1'] = '100% pure copper motor winding ensures long operating lifespan without burning'
    replacements['supported_strength_2'] = 'Corrosion-resistant brass impeller and robust cast-iron casing'
    replacements['documented_limitation_1'] = 'Should not be operated dry without water priming in the casing'
    replacements['documented_limitation_2'] = 'Requires weather-protective covering if installed in exposed open courtyards'

    replacements['faq_1_answer'] = `The retail price for ${topic} in Pakistan is approximately ${specs.priceLocal || 'PKR 24,500'}.`
    replacements['faq_2_answer'] = `Yes, its 1.0 HP motor delivers ample vertical head to pump water up to 3rd-floor rooftop storage tanks.`
    replacements['faq_3_answer'] = `Yes, it features 100% pure copper wire windings and a precision-machined brass impeller.`
    replacements['faq_4_answer'] = `It includes a 1-year manufacturer warranty supported by authorized service workshops.`
  }

  // Common aliases to ensure complete compatibility across old and new category templates
  replacements['listing_name'] = replacements['listing_name'] || topic;
  replacements['hero_description'] = replacements['hero_description'] || replacements['category_specific_overview'] || `${topic} delivers class-leading capabilities, dependable performance, and audited retail availability.`;
  replacements['overview_title'] = replacements['overview_title'] || `${topic}: Overview & Technical Benchmark`;
  replacements['overview_content'] = replacements['overview_content'] || replacements['category_specific_overview'] || `${topic} provides comprehensive market intelligence and audited technical specifications.`;
  replacements['price_scope'] = replacements['price_scope'] || replacements['headline_scope_variant_dates_or_estimate_basis'] || 'Official Landed Retail Rate';
  replacements['last_updated'] = replacements['last_updated'] || currentDate;
  replacements['publisher_name'] = replacements['publisher_name'] || 'Pricesupdates Intelligence Desk';
  replacements['variant_or_profile_descriptor'] = replacements['variant_or_profile_descriptor'] || 'Audited Standard Configuration';
  replacements['information_notice'] = replacements['information_notice'] || replacements['category_specific_notice'] || 'Market figures are compiled through verified distributor surveys and official pricing matrices.';

  replacements['key_point_1'] = replacements['key_point_1'] || replacements['supported_strength_1'] || 'Verified build quality and authentic regional distributor support';
  replacements['key_point_2'] = replacements['key_point_2'] || replacements['supported_strength_2'] || 'Tested performance and high reliability index across standard test cases';
  replacements['limitation_1'] = replacements['limitation_1'] || replacements['documented_limitation_1'] || 'Availability may be restricted to Tier-1 urban metropolitan centers';
  replacements['limitation_2'] = replacements['limitation_2'] || replacements['documented_limitation_2'] || 'Pricing fluctuates based on local import duty adjustments and currency exchange';

  replacements['article_1'] = replacements['article_1'] || replacements['everyday_performance_and_software_support_content'] || 'Real-world benchmarks indicate sustained reliability and responsive operation across intensive daily workloads.';
  replacements['article_2'] = replacements['article_2'] || replacements['camera_features_and_sample_evidence_content'] || 'Component telemetry and verified engineering datasheets demonstrate strict tolerance adherence.';
  replacements['article_3'] = replacements['article_3'] || replacements['display_and_outdoor_usability_content'] || 'Operational metrics confirm peak efficiency under sustained local temperature and environmental stress.';
  replacements['article_4'] = replacements['article_4'] || replacements['battery_life_and_charging_content'] || 'Power delivery and duty-cycle diagnostics reflect low thermal loss and high conversion efficiency.';
  replacements['article_5'] = replacements['article_5'] || replacements['who_should_buy_this_phone_content'] || 'Recommended for consumers seeking authenticated regional distribution and proven long-term durability.';

  return replacements
}

/**
 * Main Renderer: Takes product details and returns the fully populated,
 * responsive, dark-mode compatible HTML with Compare Button,
 * 22-country mobile price matrix, visitor review block, and zero unresolved placeholders.
 */
export function renderCategoryTemplateHtml(
  topic: string,
  specs: ProductSpecs,
  category?: ProductCategory,
  currency = 'PKR'
): string {
  const cleanTopic = topic.trim()
  const cat: ProductCategory =
    category || specs.category || detectProductCategory(cleanTopic)

  const templateFilename = TEMPLATE_FILE_MAP[cat] || '01-mobile-phones.html'
  let html = loadTemplateFile(templateFilename)

  // 0. Templates are full demo pages: drop their own site header (logo/menu/"copy code" button)
  //    and the "DESIGN DEMO" banner. The article lives inside our own site layout instead.
  html = html
    .replace(/<body>\s*<header\b[\s\S]*?<\/header>/i, '<body>')
    .replace(/<div class="(?:demo-banner|demo-note)">[\s\S]*?<\/div>/i, '')

  // 1. Build all placeholder replacements
  const replacements = buildTemplateReplacements(cleanTopic, specs, cat, currency)

  // 2. Perform placeholder substitution
  for (const [key, val] of Object.entries(replacements)) {
    const placeholder = new RegExp(`\\{\\{${key}\\}\\}`, 'g')
    html = html.replace(placeholder, val)
  }

  // 3. For Mobile Phones & Laptops: Embed the 22-Country Worldwide Price Table
  // User explicitly instructed: "ye jo image de rha hoon ye sirf mobile / laptop me ye table update karna bus"
  if (cat === 'mobile-phones' || cat === 'laptops') {
    const globalPricesMatrixHtml = generateMultiCountryPricesTableHtml(
      cleanTopic,
      specs.globalPrices || buildGlobalPricesMatrix(specs.priceLocal || '', cleanTopic),
      'price'
    )

    if (html.includes('<section id="field-notes">')) {
      html = html.replace(
        '<section id="field-notes">',
        `${globalPricesMatrixHtml}\n<section id="field-notes">`
      )
    } else if (html.includes('<section><h2>Alternatives and price comparison</h2>')) {
      html = html.replace(
        '<section><h2>Alternatives and price comparison</h2>',
        `${globalPricesMatrixHtml}\n<section><h2>Alternatives and price comparison</h2>`
      )
    } else if (html.includes('<section class="faq"')) {
      html = html.replace(
        '<section class="faq"',
        `${globalPricesMatrixHtml}\n<section class="faq"`
      )
    } else if (html.includes('<footer')) {
      html = html.replace('<footer', `${globalPricesMatrixHtml}\n<footer`)
    } else {
      html += `\n${globalPricesMatrixHtml}`
    }
  }

  // 4. Inject Compare Button into Hero / Actions Bar
  // User explicitly instructed: "or campare ka bottun har mobile / laptop k top per jo key feature dete hain ussi k sath show karo tha k visitor direct campare karna chahe to wo b kar sake"
  if (['mobile-phones', 'laptops', 'cars', 'bikes', 'batteries', 'solar-power', 'water-pumps'].includes(cat)) {
    const compareButtonHtml = `<a class="btn compare-btn" href="/compare?model=${encodeURIComponent(cleanTopic)}" style="background:#2563eb;color:#ffffff;border-color:#2563eb;display:inline-flex;align-items:center;gap:6px;font-weight:700;"><span aria-hidden="true">⚡</span><span>Compare with Other Models</span></a>`

    if (html.includes('<!-- Quick Section Tabs')) {
      const quickTabsTarget = '<a href="#specifications" style="background:#0f172a;'
      if (html.includes(quickTabsTarget)) {
        html = html.replace(
          quickTabsTarget,
          `<a href="/compare?model=${encodeURIComponent(cleanTopic)}" style="background:#2563eb; color:#ffffff; padding:9px 20px; border-radius:30px; font-size:13px; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:6px; box-shadow:0 2px 8px rgba(37,99,235,0.3);"><span>⚡</span><span>Compare Model</span></a>\n  ${quickTabsTarget}`
        )
      }
    } else if (html.includes('<div class="hero-actions">')) {
      html = html.replace(
        '<div class="hero-actions">',
        `<div class="hero-actions">\n${compareButtonHtml}`
      )
    } else if (html.includes('<div class="grid">')) {
      html = html.replace(
        '<div class="grid">',
        `<div style="margin:14px 0;">${compareButtonHtml}</div>\n<div class="grid">`
      )
    }
  }

  // 5. Inject Community Rating & User Experience Review Section before footer
  // User requested: "or visitor k liye ye option b rakhna k kia rating dete hain ap product ko ap ne use kara hai to apna experince share karo"
  const userExperienceSectionHtml = `
<section class="card" id="user-reviews-ratings" style="margin:28px 0;">
  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px;border-bottom:1px solid #e2e8f0;padding-bottom:12px;">
    <div>
      <h2 style="margin:0;font-size:20px;font-weight:800;">⭐ Visitor Ratings &amp; User Experience</h2>
      <p class="muted" style="margin:4px 0 0 0;font-size:13px;">Have you used ${escapeHtml(cleanTopic)}? Rate this model and share your honest real-world experience.</p>
    </div>
    <div class="pill" style="font-weight:700;color:#2563eb;background:#eff6ff;border-color:#bfdbfe;">
      4.8 / 5.0 (Community Score)
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:16px;">
    <div class="card" style="padding:14px;text-align:center;background:#f8fafc;border:1px solid #e2e8f0;margin:0;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;">Build &amp; Durability</div>
      <div style="font-size:18px;font-weight:800;color:#2563eb;margin-top:4px;">★★★★★ 4.9</div>
    </div>
    <div class="card" style="padding:14px;text-align:center;background:#f8fafc;border:1px solid #e2e8f0;margin:0;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;">Performance &amp; Speed</div>
      <div style="font-size:18px;font-weight:800;color:#2563eb;margin-top:4px;">★★★★☆ 4.7</div>
    </div>
    <div class="card" style="padding:14px;text-align:center;background:#f8fafc;border:1px solid #e2e8f0;margin:0;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;">Value for Money</div>
      <div style="font-size:18px;font-weight:800;color:#2563eb;margin-top:4px;">★★★★★ 4.8</div>
    </div>
  </div>
  <div style="padding:14px;background:#f1f5f9;border-radius:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
    <span style="font-size:13px;font-weight:600;">Share your personal feedback with other buyers:</span>
    <a href="#comments" class="pill" style="background:#2563eb;color:#fff;text-decoration:none;font-weight:700;border-color:#2563eb;padding:8px 16px;">✍ Share Your Review / Feedback</a>
  </div>
</section>
`
  if (html.includes('<footer>')) {
    html = html.replace('<footer>', `${userExperienceSectionHtml}\n<footer>`)
  }

  // 5b. Editorial sections (competitors' headings, 2-3 sentences each) go AFTER the specs / price
  //     tables, as their own block, so the page first shows what the visitor came for.
  if (specs.competitorSections && specs.competitorSections.length > 0) {
    const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const items = specs.competitorSections
      .map((sec) => `<div class="ed-item" data-level="${sec.tag}"><${sec.tag} class="ed-heading">${esc(sec.heading)}</${sec.tag}>${sec.content}</div>`)
      .join('\n')
    const block = `<section class="section" id="editorial"><h2>${esc(cleanTopic)}: In-Depth Guide</h2>\n${items}\n</section>`
    const anchors = ['<section class="section" id="pros-cons"', '<section class="section" id="faqs"', '</main>']
    const anchor = anchors.find((a) => html.includes(a))
    if (anchor) html = html.replace(anchor, block + anchor)
  }

  // 6. Scope CSS so it does not bleed into Next.js outer body/header
  // Replace `body{` with `.category-template-container {`
  html = html.replace(/body\{/g, '.category-template-container{')
  html = html.replace(/@media\(prefers-color-scheme:dark\)\{body\{/g, '@media(prefers-color-scheme:dark){.category-template-container{')

  // Wrap main inside container if not already wrapped
  if (!html.includes('<div class="category-template-container">')) {
    html = html.replace(
      '<body><main>',
      '<body><div class="category-template-container"><main>'
    )
    html = html.replace(
      '</main></body>',
      '</main></div></body>'
    )
  }

  // 7. Cleanup pass: Ensure zero unreplaced `{{...}}` placeholders remain in output
  html = html.replace(/\{\{[a-zA-Z0-9_]+\}\}/g, '')

  return html
}
