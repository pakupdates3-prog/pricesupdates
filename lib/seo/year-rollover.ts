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
 * Rolls only a year that dates the article ("Price in Pakistan 2025", "Net Worth 2025").
 * A year in the product's own name ("iPad Pro 13 (2025)", "Galaxy A7 2018") is left alone.
 */
function rollYears(text: string, currentYear: number): string {
  // "2025 Price List of ..."
  const t = text.replace(/^(\s*)(20[12]\d)(?=\s+(?:price|prices|rates?|best|top|guide|list|latest)\b)/i, (m, space, year) =>
    parseInt(year, 10) >= 2015 && parseInt(year, 10) < currentYear ? `${space}${currentYear}` : m
  )
  return t.replace(/\b(price|prices|rates?|worth|salary|best|top|guide|list|latest|updated)\b([^()<>]*?)\b(20[12]\d)\b(?!\))/gi, (m, word, between, year) => {
    const n = parseInt(year, 10)
    return n >= 2015 && n < currentYear ? `${word}${between}${currentYear}` : m
  })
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
  const currentYear = new Date().getFullYear()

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

  return rollYears(resolved, currentYear)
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
  const currentYear = new Date().getFullYear()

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

  // Headings only: years in the text and the tables are facts (launch dates, model years)
  return resolved.replace(/(<(h[1-4]|summary)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi, (_, open, _tag, text, close) => open + rollYears(text, currentYear) + close)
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
