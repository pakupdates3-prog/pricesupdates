const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const fs = require('fs')

async function run() {
  console.log('Seeding category sources into database Setting table...')

  const fileContent = fs.readFileSync('lib/research/category-sources.ts', 'utf8')
  // Strip TypeScript types
  const jsContent = fileContent
    .replace(/:\s*Record<string,\s*string\[\]>/g, '')
    .replace(/:\s*string\[\]/g, '')
    .replace(/:\s*string/g, '')
    .replace(/export const CATEGORY_TOP_SOURCES =/g, 'const CATEGORY_TOP_SOURCES =')
    .replace(/export function resolveCategorySources/g, 'function resolveCategorySources')
  
  const context = {}
  const fn = new Function('exports', jsContent + '\nexports.CATEGORY_TOP_SOURCES = CATEGORY_TOP_SOURCES;\nexports.resolveCategorySources = resolveCategorySources;')
  fn(context)
  const resolver = context.resolveCategorySources
  const sourceDict = context.CATEGORY_TOP_SOURCES

  const allCategories = await prisma.category.findMany({
    select: { id: true, name: true, slug: true, parentId: true },
  })

  console.log(`Found ${allCategories.length} categories in database.`)

  let seededCount = 0

  for (const cat of allCategories) {
    const sources = resolver(cat.slug)
    const settingKey = `saved_sources_${cat.slug}`

    await prisma.setting.upsert({
      where: { key: settingKey },
      update: {
        value: JSON.stringify(sources),
      },
      create: {
        key: settingKey,
        value: JSON.stringify(sources),
        group: 'research',
        isPublic: false,
      },
    })
    seededCount++
  }

  // Also seed preset keys (including roots and general)
  for (const [key, sources] of Object.entries(sourceDict)) {
    const settingKey = `saved_sources_${key}`
    await prisma.setting.upsert({
      where: { key: settingKey },
      update: {
        value: JSON.stringify(sources),
      },
      create: {
        key: settingKey,
        value: JSON.stringify(sources),
        group: 'research',
        isPublic: false,
      },
    })
  }

  console.log(`Successfully seeded sources for ${seededCount} categories + ${Object.keys(sourceDict).length} presets!`)
}

run()
  .catch((err) => {
    console.error('Error seeding category sources:', err)
  })
  .finally(() => prisma.$disconnect())
