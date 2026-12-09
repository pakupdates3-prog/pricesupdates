const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
}

const HIERARCHY_DATA = [
  {
    root: { name: 'Restaurants & Dining', slug: 'restaurants', description: 'Restaurant menus, dining deals, buffet rates, and branch directories worldwide' },
    countries: [
      {
        name: 'Pakistan',
        cities: ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta', 'Gujranwala', 'Sialkot', 'Hyderabad']
      },
      {
        name: 'United Arab Emirates',
        cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman']
      },
      {
        name: 'Saudi Arabia',
        cities: ['Riyadh', 'Jeddah', 'Makkah', 'Madinah', 'Dammam']
      },
      {
        name: 'United Kingdom',
        cities: ['London', 'Manchester', 'Birmingham', 'Edinburgh', 'Glasgow']
      },
      {
        name: 'United States',
        cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Miami', 'San Francisco']
      },
      {
        name: 'India',
        cities: ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai']
      },
      {
        name: 'Turkey',
        cities: ['Istanbul', 'Ankara', 'Antalya', 'Izmir']
      },
      {
        name: 'Canada',
        cities: ['Toronto', 'Vancouver', 'Montreal', 'Calgary']
      }
    ]
  },
  {
    root: { name: 'Hotels & Hostels', slug: 'hotels', description: 'Hotels, guest houses, hostels, resort room rates, and luxury stays worldwide' },
    countries: [
      {
        name: 'Pakistan',
        cities: ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Murree', 'Swat', 'Hunza', 'Gwadar', 'Peshawar', 'Multan']
      },
      {
        name: 'United Arab Emirates',
        cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ras Al Khaimah']
      },
      {
        name: 'Saudi Arabia',
        cities: ['Makkah', 'Madinah', 'Riyadh', 'Jeddah']
      },
      {
        name: 'United Kingdom',
        cities: ['London', 'Manchester', 'Birmingham', 'Edinburgh']
      },
      {
        name: 'United States',
        cities: ['New York', 'Los Angeles', 'Las Vegas', 'Miami', 'Orlando']
      },
      {
        name: 'Turkey',
        cities: ['Istanbul', 'Antalya', 'Cappadocia', 'Bodrum']
      },
      {
        name: 'India',
        cities: ['Mumbai', 'Delhi', 'Goa', 'Jaipur', 'Bangalore']
      }
    ]
  }
];

async function seed() {
  console.log('--- Seeding Restaurants & Hotels/Hostels Country & City Hierarchy ---');
  
  for (const item of HIERARCHY_DATA) {
    const rootCat = await prisma.category.upsert({
      where: { slug: item.root.slug },
      update: { name: item.root.name, description: item.root.description },
      create: {
        name: item.root.name,
        slug: item.root.slug,
        description: item.root.description,
        isActive: true
      }
    });
    console.log(`✓ Root Category: ${rootCat.name} (${rootCat.slug})`);

    for (const c of item.countries) {
      const countrySlug = `${item.root.slug}-${slugify(c.name)}`;
      const countryCat = await prisma.category.upsert({
        where: { slug: countrySlug },
        update: { name: c.name, parentId: rootCat.id },
        create: {
          name: c.name,
          slug: countrySlug,
          description: `${item.root.name} in ${c.name}`,
          parentId: rootCat.id,
          isActive: true
        }
      });
      console.log(`  └─ Country: ${countryCat.name} (${countryCat.slug})`);

      for (const cityName of c.cities) {
        const citySlug = `${item.root.slug}-${slugify(c.name)}-${slugify(cityName)}`;
        const cityCat = await prisma.category.upsert({
          where: { slug: citySlug },
          update: { name: cityName, parentId: countryCat.id },
          create: {
            name: cityName,
            slug: citySlug,
            description: `${item.root.name} in ${cityName}, ${c.name}`,
            parentId: countryCat.id,
            isActive: true
          }
        });
      }
      console.log(`     └─ Added ${c.cities.length} cities under ${c.name}`);
    }
  }

  console.log('Seeding completed successfully!');
  await prisma.$disconnect();
}

seed().catch(e => {
  console.error('Seed error:', e);
  process.exit(1);
});
