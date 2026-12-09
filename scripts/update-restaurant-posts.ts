import { PrismaClient } from '@prisma/client'
import { renderCategoryTemplateHtml } from '../lib/templates/category-templates-engine'

const prisma = new PrismaClient()

async function main() {
  const posts = await prisma.post.findMany({
    where: {
      categories: {
        some: {
          category: {
            slug: { contains: 'restaurant' },
          },
        },
      },
    },
    include: {
      categories: {
        include: {
          category: true,
        },
      },
      featuredImage: true,
    },
  })

  console.log(`Found ${posts.length} restaurant posts to update to the new template...`)

  for (const post of posts) {
    const catSlugs = post.categories.map((c) => c.category.slug)
    const catNames = post.categories.map((c) => c.category.name)

    // Detect Country
    let country = 'Pakistan'
    let currency = 'PKR'
    if (catSlugs.some((s) => s.includes('united-kingdom') || s.includes('uk'))) {
      country = 'United Kingdom'
      currency = 'GBP'
    } else if (catSlugs.some((s) => s.includes('united-states') || s.includes('usa') || s.includes('us'))) {
      country = 'United States'
      currency = 'USD'
    } else if (catSlugs.some((s) => s.includes('india'))) {
      country = 'India'
      currency = 'INR'
    } else if (catSlugs.some((s) => s.includes('uae') || s.includes('emirates'))) {
      country = 'United Arab Emirates'
      currency = 'AED'
    }

    // Detect City
    let city = 'Karachi'
    if (country === 'United Kingdom') city = 'London'
    else if (country === 'United States') city = 'New York'
    else if (country === 'United Arab Emirates') city = 'Dubai'
    else if (country === 'India') city = 'Mumbai'

    for (const name of catNames) {
      if (['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Peshawar', 'London', 'New York', 'Dubai', 'Mumbai'].includes(name)) {
        city = name
      }
    }

    // Detect Cuisine
    let cuisine = 'Contemporary Dining & Grills'
    const t = post.title.toLowerCase()
    if (t.includes('italian') || t.includes('angie') || t.includes('siamo') || t.includes('pizza') || t.includes('pasta')) {
      cuisine = 'Italian, Handmade Pasta & Regional Classics'
    } else if (t.includes('burger') || t.includes('fast food') || t.includes('wings') || t.includes('hot dog') || t.includes('diner')) {
      cuisine = 'American Fast Food, Smash Burgers & Grills'
    } else if (t.includes('ramen') || t.includes('chinese') || t.includes('asian') || t.includes('thai') || t.includes('vietnamese') || t.includes('korean') || t.includes('soothr') || t.includes('shuka')) {
      cuisine = 'Pan-Asian, Noodles & Wok Specialties'
    } else if (t.includes('seafood')) {
      cuisine = 'Fresh Coastal Seafood & Grills'
    } else if (t.includes('steak')) {
      cuisine = 'Prime Steaks, Dry-Aged Cuts & Wine Bar'
    } else if (t.includes('bbq') || t.includes('barbeque') || t.includes('karahi')) {
      cuisine = 'Authentic Charcoal BBQ & Traditional Karahi'
    } else if (t.includes('breakfast')) {
      cuisine = 'All-Day Breakfast, Brunch Platters & Artisan Coffee'
    } else if (t.includes('tacos') || t.includes('mexican')) {
      cuisine = 'Authentic Mexican Tacos, Burritos & Salsas'
    }

    const spend = currency === 'USD' ? '$28.00' : currency === 'GBP' ? '£22.00' : 'PKR 2,500'

    const specs: any = {
      category: 'restaurants',
      city,
      country,
      cuisineType: cuisine,
      costForTwo: spend,
      restaurantLocation: `Main Boulevard / Food Street, ${city}`,
      openingHours: '12:00 PM – 11:30 PM (Daily)',
      imageUrl: post.featuredImage?.url || '/assets/food.png',
      restaurantSpeciality: `Signature Chef Specials, ${cuisine}`,
    }

    const newHtml = renderCategoryTemplateHtml(post.title, specs, 'restaurants', currency)

    await prisma.post.update({
      where: { id: post.id },
      data: {
        content: newHtml,
      },
    })

    console.log(`✓ Updated [${post.title}] (${city}, ${country}) - ${newHtml.length} bytes`)
  }

  console.log('Finished updating all restaurant posts to new template!')
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect())
