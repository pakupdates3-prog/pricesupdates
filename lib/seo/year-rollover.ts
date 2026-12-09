import prisma from '@/lib/db'

export interface YearRolloverConfig {
  enabled: boolean
  currentYear: number
  autoRollCategories: string[]
  fixedCategories: string[]
  allowDynamicRuntime: boolean
}

export const DEFAULT_YEAR_ROLLOVER_CONFIG: YearRolloverConfig = {
  enabled: true,
  currentYear: new Date().getFullYear(),
  autoRollCategories: [
    'celebrities',
    'mobile-phones',
    'laptops',
    'computing',
    'electronics',
    'power',
    'solar-power',
    'appliances',
    'gaming',
  ],
  fixedCategories: [
    'automotive',
    'cars',
    'bikes',
    'motorcycles',
    'vintage',
  ],
  allowDynamicRuntime: true,
}

const SETTING_KEY = 'year_rollover_settings'

/**
 * Fetch Year Rollover Settings from DB, or fallback to sensible defaults
 */
export async function getYearRolloverConfig(): Promise<YearRolloverConfig> {
  try {
    const setting = await prisma.setting.findUnique({
      where: { key: SETTING_KEY },
    })

    if (setting?.value) {
      const parsed = JSON.parse(setting.value)
      return {
        ...DEFAULT_YEAR_ROLLOVER_CONFIG,
        ...parsed,
        currentYear: new Date().getFullYear(),
      }
    }
  } catch (err) {
    console.warn('[YearRollover] Error reading config from DB:', err)
  }

  return {
    ...DEFAULT_YEAR_ROLLOVER_CONFIG,
    currentYear: new Date().getFullYear(),
  }
}

/**
 * Save Year Rollover Settings to DB
 */
export async function saveYearRolloverConfig(config: Partial<YearRolloverConfig>): Promise<YearRolloverConfig> {
  const current = await getYearRolloverConfig()
  const updated: YearRolloverConfig = {
    ...current,
    ...config,
    currentYear: new Date().getFullYear(),
  }

  await prisma.setting.upsert({
    where: { key: SETTING_KEY },
    update: {
      value: JSON.stringify(updated),
      group: 'seo',
      description: 'Annual Year Rollover and Evergreen Content Settings per category',
    },
    create: {
      key: SETTING_KEY,
      value: JSON.stringify(updated),
      group: 'seo',
      description: 'Annual Year Rollover and Evergreen Content Settings per category',
    },
  })

  return updated
}

/**
 * Determines if a given category is configured for auto-rolling years.
 */
export function isCategoryAutoRollEnabled(
  categorySlug: string,
  config: YearRolloverConfig = DEFAULT_YEAR_ROLLOVER_CONFIG
): boolean {
  if (!config.enabled) return false
  const slug = categorySlug.toLowerCase()

  // If explicitly listed in fixed categories, skip
  if (config.fixedCategories.includes(slug)) return false

  // If explicitly in auto-roll categories, enable
  if (config.autoRollCategories.includes(slug)) return true

  // For Celebrity Net Worth, default to true
  if (slug.includes('celebrit') || slug.includes('net-worth') || slug.includes('salary')) {
    return true
  }

  return false
}

/**
 * Resolves a title with the current year if the category permits auto-rolling.
 * E.g. "Shah Rukh Khan Net Worth 2025" -> "Shah Rukh Khan Net Worth 2026"
 * Supports explicit {year} tokens as well.
 */
export function resolveTitleWithYear(
  rawTitle: string,
  categorySlugs: string[],
  config: YearRolloverConfig = DEFAULT_YEAR_ROLLOVER_CONFIG
): string {
  if (!rawTitle) return ''
  const currentYear = config.currentYear || new Date().getFullYear()

  // Always replace explicit {year} or [year] placeholders
  let resolved = rawTitle
    .replace(/\{year\}/gi, String(currentYear))
    .replace(/\[year\]/gi, String(currentYear))

  if (!config.enabled || !config.allowDynamicRuntime) {
    return resolved
  }

  // Check if any of the post's categories allow auto-rolling
  const allowsAutoRoll = categorySlugs.some((slug) => isCategoryAutoRollEnabled(slug, config))
  if (!allowsAutoRoll) {
    return resolved
  }

  // Regex to match past years (from 2020 up to currentYear - 1)
  // For example, if currentYear is 2026, it matches 2020, 2021, 2022, 2023, 2024, 2025
  // If currentYear is 2027, it matches 2020 through 2026
  const pastYearsPattern = new RegExp(`\\b(20[12][0-9])\\b`, 'g')

  resolved = resolved.replace(pastYearsPattern, (matchedYear) => {
    const num = parseInt(matchedYear, 10)
    // Only roll forward if the year is strictly less than currentYear
    if (num >= 2015 && num < currentYear) {
      return String(currentYear)
    }
    return matchedYear
  })

  return resolved
}

/**
 * Resolves HTML content with the current year for evergreen categories.
 */
export function resolveContentWithYear(
  htmlContent: string,
  categorySlugs: string[],
  config: YearRolloverConfig = DEFAULT_YEAR_ROLLOVER_CONFIG
): string {
  if (!htmlContent) return ''
  const currentYear = config.currentYear || new Date().getFullYear()

  // Replace explicit tokens
  let resolved = htmlContent
    .replace(/\{year\}/gi, String(currentYear))
    .replace(/\[year\]/gi, String(currentYear))

  if (!config.enabled || !config.allowDynamicRuntime) {
    return resolved
  }

  const allowsAutoRoll = categorySlugs.some((slug) => isCategoryAutoRollEnabled(slug, config))
  if (!allowsAutoRoll) {
    return resolved
  }

  // Replace past years in headings and emphasis tags (e.g. <h2>...2025...</h2> -> 2026)
  const pastYearsPattern = new RegExp(`\\b(20[12][0-9])\\b`, 'g')

  resolved = resolved.replace(pastYearsPattern, (matchedYear) => {
    const num = parseInt(matchedYear, 10)
    if (num >= 2018 && num < currentYear) {
      return String(currentYear)
    }
    return matchedYear
  })

  return resolved
}

/**
 * Scans all posts in the database to detect posts with outdated years in titles.
 */
export async function scanOutdatedYearPosts() {
  const currentYear = new Date().getFullYear()

  const categories = await prisma.category.findMany({
    where: { parentId: null },
    include: {
      children: {
        select: { id: true, name: true, slug: true },
      },
      posts: {
        include: {
          post: {
            select: { id: true, title: true, slug: true, status: true, updatedAt: true },
          },
        },
      },
    },
    orderBy: { name: 'asc' },
  })

  const pastYearRegex = new RegExp(`\\b(20[12][0-9])\\b`)

  const summary = categories.map((cat) => {
    let totalPosts = cat.posts.length
    const outdatedPosts: { id: string; title: string; slug: string; detectedYear: number }[] = []

    cat.posts.forEach((cp) => {
      const match = cp.post.title.match(pastYearRegex)
      if (match) {
        const year = parseInt(match[1], 10)
        if (year < currentYear) {
          outdatedPosts.push({
            id: cp.post.id,
            title: cp.post.title,
            slug: cp.post.slug,
            detectedYear: year,
          })
        }
      }
    })

    return {
      categoryId: cat.id,
      categoryName: cat.name,
      categorySlug: cat.slug,
      totalPosts,
      outdatedCount: outdatedPosts.length,
      outdatedPosts,
    }
  })

  return {
    currentYear,
    categories: summary,
  }
}

/**
 * Permanently updates post titles in DB from sourceYear to targetYear for specified categories.
 */
export async function batchUpdatePostYearsInDb(
  categorySlugs: string[],
  sourceYear: number,
  targetYear: number
) {
  if (!sourceYear || !targetYear || sourceYear === targetYear) {
    throw new Error('Invalid source or target year for batch update')
  }

  const posts = await prisma.post.findMany({
    where: {
      categories: {
        some: {
          category: {
            slug: { in: categorySlugs },
          },
        },
      },
      title: {
        contains: String(sourceYear),
      },
    },
    select: {
      id: true,
      title: true,
      content: true,
      slug: true,
    },
  })

  let updatedCount = 0
  const sourcePattern = new RegExp(`\\b${sourceYear}\\b`, 'g')

  for (const post of posts) {
    const newTitle = post.title.replace(sourcePattern, String(targetYear))
    const newContent = post.content ? post.content.replace(sourcePattern, String(targetYear)) : post.content

    await prisma.post.update({
      where: { id: post.id },
      data: {
        title: newTitle,
        content: newContent,
      },
    })
    updatedCount++
  }

  return {
    success: true,
    matchedPosts: posts.length,
    updatedCount,
    sourceYear,
    targetYear,
  }
}
