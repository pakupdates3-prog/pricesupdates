const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function slugify(text) {
  return text.toString().toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-');
}

const countries = [
  { name: 'Pakistan', cities: ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Murree', 'Swat', 'Hunza', 'Gwadar', 'Peshawar', 'Multan', 'Faisalabad'] },
  { name: 'United Arab Emirates', cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ras Al Khaimah', 'Ajman'] },
  { name: 'Saudi Arabia', cities: ['Makkah', 'Madinah', 'Riyadh', 'Jeddah', 'Dammam'] },
  { name: 'United Kingdom', cities: ['London', 'Manchester', 'Birmingham', 'Edinburgh', 'Glasgow'] },
  { name: 'United States', cities: ['New York', 'Los Angeles', 'Chicago', 'San Francisco', 'Miami'] },
  { name: 'Turkey', cities: ['Istanbul', 'Antalya', 'Cappadocia', 'Bodrum', 'Ankara'] },
  { name: 'India', cities: ['Mumbai', 'Delhi', 'Goa', 'Jaipur', 'Bangalore'] },
  { name: 'Canada', cities: ['Toronto', 'Vancouver', 'Montreal', 'Calgary'] }
];

async function run() {
  const root = await prisma.category.upsert({
    where: { slug: 'hostels' },
    update: { name: 'Hostels & Accommodations', description: 'Student hostels, backpacker stays, dormitory rooms, and budget accommodations worldwide' },
    create: {
      name: 'Hostels & Accommodations',
      slug: 'hostels',
      description: 'Student hostels, backpacker stays, dormitory rooms, and budget accommodations worldwide',
      isActive: true
    }
  });
  console.log('Root hostel category:', root.id);

  for (const c of countries) {
    const cSlug = 'hostels-' + slugify(c.name);
    const countryCat = await prisma.category.upsert({
      where: { slug: cSlug },
      update: { name: c.name, parentId: root.id },
      create: { name: c.name, slug: cSlug, description: 'Hostels in ' + c.name, parentId: root.id, isActive: true }
    });
    for (const city of c.cities) {
      const citySlug = 'hostels-' + slugify(c.name) + '-' + slugify(city);
      await prisma.category.upsert({
        where: { slug: citySlug },
        update: { name: city, parentId: countryCat.id },
        create: { name: city, slug: citySlug, description: 'Hostels in ' + city + ', ' + c.name, parentId: countryCat.id, isActive: true }
      });
    }
  }
  console.log('Hostels categories seeded successfully!');
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
