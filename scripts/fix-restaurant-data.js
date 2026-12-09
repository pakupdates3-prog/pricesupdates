const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

const NYC_RESTAURANTS = [
  {
    slug: 'don-angie',
    cleanName: 'Don Angie',
    country: 'United States',
    countryIso: 'US',
    countryLabel: 'USA',
    city: 'New York City',
    address: '103 Greenwich Ave, New York, NY 10014 (West Village, Manhattan)',
    cuisine: 'Italian, Handmade Pasta & Regional Classics',
    spend: '$75 – $110',
    hours: '5:00 PM – 10:30 PM (Daily)',
    imagePath: '/uploads/restaurants/don-angie.png',
    intro: 'Don Angie is a celebrated Michelin-starred modern Italian-American destination in Manhattan’s West Village by chefs Angie Rito and Scott Tacinelli. World-famous for its rolled Pinwheel Lasagna for two, Chrysanthemum salad, and artisan sourdough pastas.',
    menuCategories: [
      {
        title: 'Appetizers & Starters',
        category: 'Starters',
        items: [
          ['Chrysanthemum Salad', 'Garlic, sesame, shaved parmesan & tender greens', '$24.00'],
          ['Stuffed Garlic Flatbread', 'Cultured butter, garlic confit, provolone & herbs', '$19.00'],
          ['Buffalo Milk Caramelle', 'Pickled persimmon, toasted sesame & brown butter', '$32.00'],
          ['Stracciatella & Prosciutto', 'Warm rosemary focaccia with 24-month aged di Parma', '$26.00'],
        ]
      },
      {
        title: 'Signature Handmade Pastas',
        category: 'Pastas',
        items: [
          ['Famous Pinwheel Lasagna for Two', 'Rolled lasagna spiral, sausage, robust besciamella & tomato', '$68.00'],
          ['Garganelli', 'Braised sweet onion, guanciale, chili & pecorino', '$30.00'],
          ['Sourdough Pasta & Seasonal Ragu', 'Heirloom heritage pork ragu, sage & parmigiano', '$34.00'],
          ['Sardinian Gnocchetti', 'Slow-cooked lamb neck ragu & wild mountain saffron', '$32.00'],
        ]
      },
      {
        title: 'Main Courses & Grills',
        category: 'Mains',
        items: [
          ['Veal Da Sarafina', 'Crispy milk-fed veal cutlet, provel cheese, tartufo & prosciutto', '$48.00'],
          ['Wood-Fired Mediterranean Branzino', 'Meyer lemon salsa verde, caper berries & watercress', '$46.00'],
          ['Glazed Heritage Pork Chop', 'Smoked apple butter, polenta rustica & pickled shallots', '$44.00'],
        ]
      },
      {
        title: 'Desserts & Digestifs',
        category: 'Desserts',
        items: [
          ['Fior di Latte Mochi', 'Aged olive oil, sea salt & amaro caramel', '$18.00'],
          ['Tiramisu al Cacao', 'Mascarpone mousse, espresso liqueur & ladyfingers', '$16.00'],
          ['Espresso Martini Speciale', 'Cold brew, vodka, amaro nonino & dark chocolate bitters', '$21.00'],
        ]
      }
    ]
  },
  {
    slug: 'ivan-ramen',
    cleanName: 'Ivan Ramen',
    country: 'United States',
    countryIso: 'US',
    countryLabel: 'USA',
    city: 'New York City',
    address: '25 Clinton St, New York, NY 10002 (Lower East Side, Manhattan)',
    cuisine: 'Authentic Tokyo Ramen & Japanese Izakaya',
    spend: '$25 – $45',
    hours: '12:00 PM – 10:00 PM (Daily)',
    imagePath: '/uploads/restaurants/ivan-ramen.png',
    intro: 'Ivan Ramen is chef Ivan Orkin’s acclaimed Lower East Side noodle shop, renowned for rye noodles crafted in-house, rich double broths, and sensational garlic mazemen.',
    menuCategories: [
      {
        title: 'Appetizers & Izakaya Small Plates',
        category: 'Starters',
        items: [
          ['Pork & Cabbage Gyoza', 'Crispy pan-fried dumplings with sesame scallion dip', '$12.00'],
          ['Japanese Fried Chicken (Karaage)', 'Triple crunch marinated thigh with shiso mayo', '$14.00'],
          ['Cucumber Salad with Szechuan Chili', 'Smashed Persian cucumbers with chili oil', '$9.00'],
        ]
      },
      {
        title: 'Signature Ramen Bowls',
        category: 'Ramen',
        items: [
          ['Triple Pork Triple Garlic Mazemen', 'Rich brothless noodles with pork belly, tonkotsu tare & crispy garlic', '$21.00'],
          ['Tokyo Shio Ramen', 'Double chicken & dashi broth with pork chashu & soft egg', '$19.50'],
          ['Spicy Red Chili Ramen', 'Roasted tomato dashi, minced pork & fermented chili tare', '$20.50'],
          ['Vegetarian Shoyu Ramen', 'Enoki mushroom dashi with roast tomato and tofu', '$18.50'],
        ]
      },
      {
        title: 'Rice Bowls & Drinks',
        category: 'Bowls & Drinks',
        items: [
          ['Roast Pork Chashu Don', 'Caramelized pork belly over steamed sushi rice', '$14.00'],
          ['Matcha Green Tea Iced Latte', 'Whisked Uji matcha with oat milk', '$6.50'],
          ['Sapporo Draft Beer', 'Chilled Japanese lager on tap (Pint)', '$8.50'],
        ]
      }
    ]
  },
  {
    slug: 'ci-siamo',
    cleanName: 'Ci Siamo',
    country: 'United States',
    countryIso: 'US',
    countryLabel: 'USA',
    city: 'New York City',
    address: '440 W 33rd St Suite 100, New York, NY 10001 (Manhattan West)',
    cuisine: 'Wood-Fired Italian & Regional Hand-Crafted Pastas',
    spend: '$70 – $110',
    hours: '11:30 AM – 10:30 PM (Daily)',
    imagePath: '/uploads/restaurants/ci-siamo.png',
    intro: 'Ci Siamo by Union Square Hospitality Group and chef Hillary Sterling is Manhattan West’s premier dining room, celebrated for wood-fired roasting and live-fire Italian cooking.',
    menuCategories: [
      {
        title: 'Antipasti & Live-Fire Appetizers',
        category: 'Starters',
        items: [
          ['Caramelized Onion Torta', 'Pecorino fonduta, balsamic glaze & flaky crust', '$23.00'],
          ['Wood-Roasted Mushrooms', 'Garlic, thyme, shallots & cured egg yolk', '$21.00'],
          ['Smoked Trout Bruschetta', 'Toasted sourdough with radish and horseradish cream', '$19.00'],
        ]
      },
      {
        title: 'Primi / Hand-Rolled Pastas',
        category: 'Pastas',
        items: [
          ['Stracci with Braised Rabbit', 'Torn pasta sheets, pine nuts, rosemary & castelvetrano olives', '$31.00'],
          ['Cavatelli with Tomato & Sausage', 'House-ground fennel sausage with smoked chili', '$28.00'],
          ['Rigatoni alla Vodka', 'Spicy calabrian cream sauce with parmigiano reggiano', '$26.00'],
        ]
      },
      {
        title: 'Secondi / Wood-Fired Roasts',
        category: 'Mains',
        items: [
          ['Smoked Heritage Pork Chop', 'Charred chicory, roasted plums & cider glaze', '$46.00'],
          ['Wood-Roasted Whole Trout', 'Toasted pine nuts, preserved lemon & wild herbs', '$42.00'],
        ]
      }
    ]
  },
  {
    slug: 'kochi-korean-fine-dining',
    cleanName: 'Kochi - Korean Fine Dining',
    country: 'United States',
    countryIso: 'US',
    countryLabel: 'USA',
    city: 'New York City',
    address: '652 10th Ave, New York, NY 10036 (Hell\'s Kitchen, Manhattan)',
    cuisine: 'Michelin-Starred Korean Skewer Tasting Menu',
    spend: '$135 – $165',
    hours: '5:00 PM – 10:00 PM (Daily)',
    imagePath: '/uploads/restaurants/kochi-korean-fine-dining.png',
    intro: 'Kochi is chef Shim Sungchul’s Michelin-starred restaurant in Hell’s Kitchen, inspired by traditional royal Korean court banquets presented on refined charcoal skewers.',
    menuCategories: [
      {
        title: 'Tasting Menu & Course Selections',
        category: 'Tasting Courses',
        items: [
          ['9-Course Korean Royal Court Skewer Tasting', 'Multi-course culinary journey with seasonal charcoal skewers', '$145.00'],
          ['Gochujang Marinated Pork Belly Skewer', 'Charcoal-grilled heritage pork with apple ssamjang', '$18.00'],
          ['Hanwoo Style Wagyu Skewer', 'Truffle soy glaze, charred scallion & perilla leaf', '$24.00'],
          ['Black Cod Skewer with Doenjang', 'Sweet miso fermented glaze & crispy lotus chip', '$22.00'],
        ]
      },
      {
        title: 'Rice & Accompaniments',
        category: 'Rice & Bowls',
        items: [
          ['Bibimbap Course with Seasonal Greens', 'Charcoal-crisped rice, poached egg & toasted sesame oil', '$20.00'],
          ['Ssam Platter with House Ferments', 'Artisan perilla leaves, aged kimchi & seasonal pickles', '$12.00'],
        ]
      }
    ]
  },
  {
    slug: 'pastis',
    cleanName: 'Pastis',
    country: 'United States',
    countryIso: 'US',
    countryLabel: 'USA',
    city: 'New York City',
    address: '52 Gansevoort St, New York, NY 10014 (Meatpacking District, Manhattan)',
    cuisine: 'Classic French Bistro & Brasserie',
    spend: '$55 – $95',
    hours: '10:00 AM – 11:00 PM (Daily)',
    imagePath: '/uploads/restaurants/pastis.png',
    intro: 'Pastis is Keith McNally and Stephen Starr’s iconic Meatpacking District brasserie, synonymous with golden bistro dining, oysters, and world-class Steak Frites in New York City.',
    menuCategories: [
      {
        title: 'Hors d’Oeuvres & Raw Bar',
        category: 'Starters',
        items: [
          ['Classic French Onion Soup', 'Caramelized gruyère crouton with rich beef broth', '$19.00'],
          ['Escargots de Bourgogne', 'Garlic herb butter, pernod & warm baguette', '$22.00'],
          ['Oysters on the Half Shell (Half Dozen)', 'Mignonette, lemon & cocktail sauce', '$24.00'],
        ]
      },
      {
        title: 'Plats Principaux / Bistro Classics',
        category: 'Mains',
        items: [
          ['Steak Frites', 'Prime hanger steak, maïtre d\'hôtel butter & hand-cut pommes frites', '$46.00'],
          ['Crispy Duck Confit', 'Beluga lentils, frisée salad & lardon vinaigrette', '$38.00'],
          ['Trout Amandine', 'Haricots verts, browned butter, toasted almonds & lemon', '$36.00'],
          ['Pastis Cheeseburger', 'Two prime patties, american cheese & grilled onions', '$27.00'],
        ]
      },
      {
        title: 'Desserts & Wine',
        category: 'Desserts & Wine',
        items: [
          ['Profiteroles with Warm Chocolate', 'Vanilla bean gelato with Valrhona dark chocolate sauce', '$15.00'],
          ['Creme Brulee a la Vanille', 'Tahitian vanilla custard with caramelized sugar top', '$14.00'],
          ['Cotes du Rhone Reserve (Glass)', 'French red wine pairing', '$17.00'],
        ]
      }
    ]
  },
  {
    slug: 'shuka',
    cleanName: 'Shuka',
    country: 'United States',
    countryIso: 'US',
    countryLabel: 'USA',
    city: 'New York City',
    address: '38 MacDougal St, New York, NY 10012 (SoHo, Manhattan)',
    cuisine: 'Eastern Mediterranean & Mezze Feast',
    spend: '$40 – $70',
    hours: '11:00 AM – 10:30 PM (Daily)',
    imagePath: '/uploads/restaurants/shuka.png',
    intro: 'Shuka in SoHo is chef Ayesha Nurdjaja’s vibrant Eastern Mediterranean destination, known for house-baked pita bread, shakshuka, and vibrant spiced mezze platters.',
    menuCategories: [
      {
        title: 'Dips & Fresh Hearth Bread',
        category: 'Dips',
        items: [
          ['The Feast of All Dips with Fresh Pita', 'Whipped feta, hummus, labneh, babaganoush & house pita', '$28.00'],
          ['Whipped Feta & Sweet Pistachio', 'Wild honey, cracked black pepper & crushed pistachios', '$15.00'],
          ['Smoked Eggplant Baba Ghanoush', 'Pomegranate seeds, sumac & extra virgin olive oil', '$14.00'],
        ]
      },
      {
        title: 'Mezze & Hot Plates',
        category: 'Mezze',
        items: [
          ['Crispy Fried Halloumi', 'Spiced honey, toasted sesame seeds & fresh mint', '$18.00'],
          ['Classic Shakshuka with Poached Eggs', 'Spiced tomato bell pepper sauce, sheep’s milk feta & hot pita', '$21.00'],
          ['Chicken Shawarma Platter', 'Tahini, pickled turnip, amba & spiced turmeric rice', '$26.00'],
        ]
      }
    ]
  },
  {
    slug: 'soothr',
    cleanName: 'Soothr',
    country: 'United States',
    countryIso: 'US',
    countryLabel: 'USA',
    city: 'New York City',
    address: '204 E 13th St, New York, NY 10003 (East Village, Manhattan)',
    cuisine: 'Michelin Bib Gourmand Thai Noodle Bar & Street Fare',
    spend: '$30 – $55',
    hours: '12:00 PM – 10:30 PM (Daily)',
    imagePath: '/uploads/restaurants/soothr.png',
    intro: 'Soothr (pronounced “sood”) is an acclaimed Michelin Bib Gourmand Thai restaurant in the East Village, celebrated for explosive regional noodles and wok specialities.',
    menuCategories: [
      {
        title: 'Signature Noodles & Soups',
        category: 'Noodles',
        items: [
          ['Sukhothai Tom Yum Noodle Soup', 'Barbecue pork, crispy wonton, crushed peanut & lime broth', '$19.00'],
          ['Duck Noodles (Koong Ob Woon Sen)', 'Slow-braised five-spice duck over flat rice noodles', '$22.00'],
          ['Crab Pad Thai', 'Lump jumbo blue crab meat, tamarind, egg, bean sprouts & chives', '$26.00'],
        ]
      },
      {
        title: 'Wok Specialties & Curries',
        category: 'Wok & Curry',
        items: [
          ['Khao Soi with Braised Chicken Leg', 'Northern Thai coconut curry noodle soup with pickled mustard', '$21.00'],
          ['Crispy Pork Belly with Chinese Broccoli', 'High-heat wok tossed with garlic chili oyster sauce', '$23.00'],
          ['Thai Iced Tea with Condensed Milk', 'Traditional Ceylon tea blend with evaporated milk', '$6.00'],
        ]
      }
    ]
  },
  {
    slug: 'american-restaurants',
    cleanName: 'American Restaurants',
    country: 'United States',
    countryIso: 'US',
    countryLabel: 'USA',
    city: 'New York City',
    address: 'Midtown & Lower Manhattan, New York, NY',
    cuisine: 'Contemporary American Diners, Steakhouses & Grills',
    spend: '$35 – $75',
    hours: '8:00 AM – 11:00 PM (Daily)',
    imagePath: '/uploads/restaurants/american-restaurants.png',
    intro: 'A comprehensive guide to classic and contemporary American dining in New York, spanning traditional diners, smash burgers, prime dry-aged steakhouses, and artisanal grills.',
    menuCategories: [
      {
        title: 'All-Day American Classics',
        category: 'Classics',
        items: [
          ['Prime Dry-Aged Cheeseburger', 'Custom brisket blend, aged cheddar, special sauce & fries', '$24.00'],
          ['Buttermilk Fried Chicken Sandwich', 'House pickles, creamy slaw & Nashville hot dip', '$19.50'],
          ['Classic Club Sandwich with Smoked Turkey', 'Crispy bacon, lettuce, beefsteak tomato & herb aioli', '$18.00'],
          ['New England Clam Chowder', 'Smoked bacon, tender sea clams, potatoes & oyster crackers', '$14.00'],
        ]
      },
      {
        title: 'Steaks & Grill Entrees',
        category: 'Grill',
        items: [
          ['USDA Prime New York Strip (12 oz)', 'Herb butter, roasted garlic head & crispy fries', '$54.00'],
          ['Baby Back Pork Ribs (Half Rack)', 'Slow-smoked hickory barbecue sauce & charred cornbread', '$32.00'],
        ]
      }
    ]
  }
];

function buildMenuTablesHtml(categories) {
  return categories.map(cat => {
    const rows = cat.items.map(it => `
      <tr>
        <td><strong>${it[0]}</strong></td>
        <td>${it[1]}</td>
        <td class="text-right"><strong class="price-val">${it[2]}</strong></td>
      </tr>
    `).join('');

    return `
      <div class="menu-category">
        <h3>${cat.title}</h3>
        <div class="table-scroll">
          <table class="prices">
            <thead>
              <tr>
                <th scope="col" style="width:45%">Menu item / deal</th>
                <th scope="col" style="width:30%">Serving / includes</th>
                <th scope="col" style="width:25%; text-align:right">Price</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }).join('\n');
}

function buildRestaurantDetailsHtml(rest) {
  return `
    <tr><th scope="row">Country</th><td>${rest.country}</td></tr>
    <tr><th scope="row">City</th><td>${rest.city}</td></tr>
    <tr><th scope="row">Branch Address</th><td>${rest.address}</td></tr>
    <tr><th scope="row">Cuisine</th><td>${rest.cuisine}</td></tr>
    <tr><th scope="row">Typical Spend</th><td><strong>${rest.spend}</strong> per person</td></tr>
    <tr><th scope="row">Opening Hours</th><td>${rest.hours}</td></tr>
    <tr><th scope="row">Menu Currency</th><td>USD ($)</td></tr>
    <tr><th scope="row">Seating</th><td>Indoor Dining, Chef Counter &amp; Bar Seating</td></tr>
    <tr><th scope="row">Reservation</th><td>Advance online reservation strongly recommended</td></tr>
  `;
}

async function main() {
  console.log('Connecting to database...');

  // 1. Ensure Categories exist
  const usCat = await prisma.category.findUnique({ where: { slug: 'restaurants-united-states' } });
  const nyCat = await prisma.category.findUnique({ where: { slug: 'restaurants-united-states-new-york' } });
  const restMainCat = await prisma.category.findFirst({ where: { slug: { in: ['restaurants-dining', 'restaurants'] } } });

  console.log('US Cat:', usCat?.id, 'NY Cat:', nyCat?.id, 'Rest Cat:', restMainCat?.id);

  // Read the 08-restaurants-dining.html template
  const templatePath = path.join(__dirname, '../templates/08-restaurants-dining.html');
  const templateHtml = fs.readFileSync(templatePath, 'utf8');

  for (const rest of NYC_RESTAURANTS) {
    console.log(`Processing ${rest.slug} (${rest.cleanName})...`);

    const existingPost = await prisma.post.findUnique({
      where: { slug: rest.slug },
      include: { featuredImage: true }
    });

    if (!existingPost) {
      console.log(`Post ${rest.slug} not found, skipping...`);
      continue;
    }

    // 1. Create / update MediaAsset
    const adminUser = await prisma.user.findFirst();
    let media = existingPost.featuredImage;
    if (!media || media.url !== rest.imagePath) {
      media = await prisma.mediaAsset.create({
        data: {
          filename: `${rest.slug}.png`,
          originalName: `${rest.cleanName} Official Photo`,
          mimeType: 'image/png',
          size: 250000,
          url: rest.imagePath,
          altText: `${rest.cleanName} Official NYC Restaurant Photo`,
          uploadedById: adminUser ? adminUser.id : existingPost.authorId
        }
      });
    }

    // 2. Generate HTML from 08 template
    const displayTitle = `${rest.cleanName} ${rest.countryLabel} Menu Prices`;
    const menuTablesHtml = buildMenuTablesHtml(rest.menuCategories);
    const detailsHtml = buildRestaurantDetailsHtml(rest);

    let html = templateHtml;
    html = html.replace(/\{\{restaurant_name\}\}/g, rest.cleanName);
    html = html.replace(/\{\{restaurant_title\}\}/g, displayTitle);
    html = html.replace(/\{\{city\}\}/g, rest.city);
    html = html.replace(/\{\{country\}\}/g, rest.country);
    html = html.replace(/\{\{restaurant_image_url\}\}/g, rest.imagePath);
    html = html.replace(/\{\{spend\}\}/g, rest.spend);
    html = html.replace(/\{\{cuisine\}\}/g, rest.cuisine);
    html = html.replace(/\{\{currency\}\}/g, 'USD');
    html = html.replace(/\{\{restaurant_intro\}\}/g, rest.intro);
    html = html.replace(/\{\{menu_context\}\}/g, `${rest.cleanName} · ${rest.city}, ${rest.country} · All prices in USD`);
    html = html.replace(/\{\{menu_tables_html\}\}/g, menuTablesHtml);
    html = html.replace(/\{\{tax_note\}\}/g, 'Prices exclude NYC local sales tax (8.875%) and customary gratuity; confirm menu with the restaurant before ordering.');
    html = html.replace(/\{\{restaurant_details_html\}\}/g, detailsHtml);

    // 3. Update Post
    await prisma.post.update({
      where: { id: existingPost.id },
      data: {
        title: rest.cleanName,
        content: html,
        excerpt: `${displayTitle}. Explore verified appetizers, handmade pastas, chef specials, drinks, and typical spend per person at ${rest.cleanName} in ${rest.city}.`,
        featuredImageId: media.id,
      }
    });

    // 4. Update Categories: disconnect Pakistan/Karachi, connect US/NY
    await prisma.postCategory.deleteMany({
      where: { postId: existingPost.id }
    });

    const catsToConnect = [
      restMainCat?.id,
      usCat?.id,
      nyCat?.id
    ].filter(Boolean);

    for (const cId of catsToConnect) {
      await prisma.postCategory.create({
        data: {
          postId: existingPost.id,
          categoryId: cId
        }
      });
    }

    console.log(`✓ Updated ${rest.slug} to ${displayTitle} (${rest.spend}, ${rest.city}, USD)`);
  }

  console.log('All NYC restaurants updated successfully!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
