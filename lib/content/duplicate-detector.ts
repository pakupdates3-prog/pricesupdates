import prisma from '@/lib/db'
import { createSlug } from '@/lib/utils'

export interface DuplicateCheckResult {
  isDuplicate: boolean
  similarity: number // 0 to 100
  reason?: string
  existingPost?: {
    id: string
    title: string
    slug: string
    status: string
    createdAt: Date
    categories?: string[]
  }
}

export interface DuplicatePair {
  id: string
  similarity: number
  matchReason: string
  primary: {
    id: string
    title: string
    slug: string
    status: string
    createdAt: Date
    categoryName?: string
  }
  secondary: {
    id: string
    title: string
    slug: string
    status: string
    createdAt: Date
    categoryName?: string
  }
}

export interface PassedDuplicatePair {
  id: string
  pairKey: string
  slugKey: string
  primaryId: string
  secondaryId: string
  primaryTitle: string
  secondaryTitle: string
  primarySlug: string
  secondarySlug: string
  passedAt: string
  reason?: string
}

/**
 * Normalizes a model or post title for strict & fuzzy comparison.
 * Strips noisy words like "price in pakistan", "specs", "review", punctuation, etc.
 * Converts '+' to 'plus' so model variants like S26+ vs S26 Ultra retain their distinct suffix.
 */
export function normalizeTitleForComparison(title: string): string {
  if (!title) return ''
  return title
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/(?:price\s+in\s+pakistan|price\s*&\s*specs|specifications|full\s+specs|official\s+price|pta\s+tax|review|overview|net\s+worth\s+202[0-9]|net\s+worth|salary|biography|meaning\s+in\s+urdu|baby\s+name).*/gi, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Calculates Token Jaccard + Overlap similarity between two strings (0 to 100).
 */
export function calculateSimilarity(str1: string, str2: string): number {
  const norm1 = normalizeTitleForComparison(str1)
  const norm2 = normalizeTitleForComparison(str2)

  if (!norm1 || !norm2) return 0
  if (norm1 === norm2) return 100

  const tokens1 = new Set(norm1.split(' ').filter((w) => w.length > 1))
  const tokens2 = new Set(norm2.split(' ').filter((w) => w.length > 1))

  if (tokens1.size === 0 || tokens2.size === 0) return 0

  let intersection = 0
  tokens1.forEach((t) => {
    if (tokens2.has(t)) intersection++
  })

  // Jaccard Index
  const union = new Set([...tokens1, ...tokens2]).size
  const jaccard = (intersection / union) * 100

  // Containment Score (if one title is completely inside another, e.g. "Infinix Hot 30" inside "Infinix Hot 30 NFC")
  const minSize = Math.min(tokens1.size, tokens2.size)
  const containment = (intersection / minSize) * 100

  // Weighted average: high containment gives high confidence
  return Math.round(containment * 0.6 + jaccard * 0.4)
}

/**
 * Checks if a product or model already exists in the database.
 * Prevents re-importing duplicate models across Mobile, Laptops, Cars, Generators, Solar, etc.
 */
export async function checkIsDuplicate(
  modelName: string,
  excludePostId?: string
): Promise<DuplicateCheckResult> {
  const cleanName = (modelName || '').trim()
  if (!cleanName) return { isDuplicate: false, similarity: 0 }

  const candidateSlug = createSlug(cleanName)
  const normalizedCandidate = normalizeTitleForComparison(cleanName)

  // Fetch passed pairs to avoid flagging models whitelisted by the admin
  const passedList = await getPassedDuplicatePairs()
  const passedSlugKeys = new Set(passedList.map((p) => p.slugKey))

  // 1. Direct Slug Match
  const exactSlugPost = await prisma.post.findFirst({
    where: {
      slug: candidateSlug,
      ...(excludePostId ? { NOT: { id: excludePostId } } : {}),
      status: { not: 'TRASH' },
    },
    include: {
      categories: {
        include: { category: true },
      },
    },
  })

  if (exactSlugPost) {
    const slugKey = [candidateSlug, exactSlugPost.slug].sort().join(':')
    if (!passedSlugKeys.has(slugKey)) {
      return {
        isDuplicate: true,
        similarity: 100,
        reason: 'Exact URL slug match already exists in database',
        existingPost: {
          id: exactSlugPost.id,
          title: exactSlugPost.title,
          slug: exactSlugPost.slug,
          status: exactSlugPost.status,
          createdAt: exactSlugPost.createdAt,
          categories: exactSlugPost.categories.map((c) => c.category.name),
        },
      }
    }
  }

  // 2. Exact Title Match (Case-Insensitive)
  const exactTitlePost = await prisma.post.findFirst({
    where: {
      title: { equals: cleanName, mode: 'insensitive' },
      ...(excludePostId ? { NOT: { id: excludePostId } } : {}),
      status: { not: 'TRASH' },
    },
    include: {
      categories: {
        include: { category: true },
      },
    },
  })

  if (exactTitlePost) {
    const slugKey = [candidateSlug, exactTitlePost.slug].sort().join(':')
    if (!passedSlugKeys.has(slugKey)) {
      return {
        isDuplicate: true,
        similarity: 100,
        reason: 'Exact model title already exists in database',
        existingPost: {
          id: exactTitlePost.id,
          title: exactTitlePost.title,
          slug: exactTitlePost.slug,
          status: exactTitlePost.status,
          createdAt: exactTitlePost.createdAt,
          categories: exactTitlePost.categories.map((c) => c.category.name),
        },
      }
    }
  }

  // 3. Search for high-similarity titles (token containment)
  const candidateWords = normalizedCandidate.split(' ').filter((w) => w.length > 2)
  if (candidateWords.length > 0) {
    // Look up posts containing at least the primary brand/keyword
    const potentialMatches = await prisma.post.findMany({
      where: {
        OR: candidateWords.map((word) => ({
          title: { contains: word, mode: 'insensitive' },
        })),
        ...(excludePostId ? { NOT: { id: excludePostId } } : {}),
        status: { not: 'TRASH' },
      },
      include: {
        categories: {
          include: { category: true },
        },
      },
      take: 20,
    })

    let highestSimilarity = 0
    let bestMatch: any = null

    for (const post of potentialMatches) {
      const slugKey = [candidateSlug, post.slug].sort().join(':')
      if (passedSlugKeys.has(slugKey)) continue // Whitelisted as distinct model

      const sim = calculateSimilarity(cleanName, post.title)
      if (sim > highestSimilarity) {
        highestSimilarity = sim
        bestMatch = post
      }
    }

    // Threshold: 80% or higher is considered a duplicate/conflict
    if (highestSimilarity >= 80 && bestMatch) {
      return {
        isDuplicate: true,
        similarity: highestSimilarity,
        reason: `High similarity (${highestSimilarity}%) with existing model "${bestMatch.title}"`,
        existingPost: {
          id: bestMatch.id,
          title: bestMatch.title,
          slug: bestMatch.slug,
          status: bestMatch.status,
          createdAt: bestMatch.createdAt,
          categories: bestMatch.categories.map((c: any) => c.category.name),
        },
      }
    }
  }

  return { isDuplicate: false, similarity: 0 }
}

/**
 * Retrieves list of duplicate pairs passed/whitelisted by admin.
 */
export async function getPassedDuplicatePairs(): Promise<PassedDuplicatePair[]> {
  try {
    const setting = await prisma.setting.findUnique({
      where: { key: 'passed_duplicate_pairs' },
    })
    if (!setting?.value) return []
    return JSON.parse(setting.value)
  } catch (err: any) {
    console.warn('Error reading passed duplicate pairs:', err.message)
    return []
  }
}

/**
 * Marks a duplicate pair as passed / approved valid variant so it is never flagged again.
 */
export async function passDuplicatePair(data: {
  id?: string
  primaryId: string
  secondaryId: string
  primaryTitle: string
  secondaryTitle: string
  primarySlug: string
  secondarySlug: string
  reason?: string
}): Promise<PassedDuplicatePair[]> {
  const currentList = await getPassedDuplicatePairs()
  const pairKey = [data.primaryId, data.secondaryId].sort().join(':')
  const slugKey = [data.primarySlug, data.secondarySlug].sort().join(':')
  const pairId = data.id || `dup_${pairKey}`

  // Check if already in list
  const filtered = currentList.filter(
    (item) => item.pairKey !== pairKey && item.slugKey !== slugKey && item.id !== pairId
  )

  const newEntry: PassedDuplicatePair = {
    id: pairId,
    pairKey,
    slugKey,
    primaryId: data.primaryId,
    secondaryId: data.secondaryId,
    primaryTitle: data.primaryTitle,
    secondaryTitle: data.secondaryTitle,
    primarySlug: data.primarySlug,
    secondarySlug: data.secondarySlug,
    passedAt: new Date().toISOString(),
    reason: data.reason || 'Approved by admin as distinct valid model variant',
  }

  const updatedList = [newEntry, ...filtered]

  await prisma.setting.upsert({
    where: { key: 'passed_duplicate_pairs' },
    update: { value: JSON.stringify(updatedList) },
    create: {
      key: 'passed_duplicate_pairs',
      value: JSON.stringify(updatedList),
      group: 'content',
      description: 'Model pairs passed by admin as legitimate distinct variants (e.g. S26+ vs S26 Ultra)',
    },
  })

  return updatedList
}

/**
 * Unpasses a previously whitelisted duplicate pair so it will be re-evaluated.
 */
export async function unpassDuplicatePair(targetKey: string): Promise<PassedDuplicatePair[]> {
  const currentList = await getPassedDuplicatePairs()
  const updatedList = currentList.filter(
    (item) =>
      item.id !== targetKey &&
      item.pairKey !== targetKey &&
      item.slugKey !== targetKey
  )

  await prisma.setting.upsert({
    where: { key: 'passed_duplicate_pairs' },
    update: { value: JSON.stringify(updatedList) },
    create: {
      key: 'passed_duplicate_pairs',
      value: JSON.stringify(updatedList),
      group: 'content',
      description: 'Model pairs passed by admin as legitimate distinct variants (e.g. S26+ vs S26 Ultra)',
    },
  })

  return updatedList
}

/**
 * Scans the entire database to discover all duplicate or near-identical pairs of posts.
 * Automatically excludes all pairs that have been marked as 'passed' by the admin.
 */
export async function scanAllDuplicates(): Promise<DuplicatePair[]> {
  const passedList = await getPassedDuplicatePairs()
  const passedPairKeys = new Set<string>()
  const passedSlugKeys = new Set<string>()

  for (const p of passedList) {
    if (p.pairKey) passedPairKeys.add(p.pairKey)
    if (p.slugKey) passedSlugKeys.add(p.slugKey)
    if (p.id) passedPairKeys.add(p.id)
  }

  const allPosts = await prisma.post.findMany({
    where: { status: { not: 'TRASH' } },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      createdAt: true,
      categories: {
        take: 1,
        include: { category: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 500, // Safe scan window
  })

  const duplicatePairs: DuplicatePair[] = []
  const seenPairKeys = new Set<string>()

  for (let i = 0; i < allPosts.length; i++) {
    for (let j = i + 1; j < allPosts.length; j++) {
      const postA = allPosts[i]
      const postB = allPosts[j]

      const pairKey = [postA.id, postB.id].sort().join(':')
      const slugKey = [postA.slug, postB.slug].sort().join(':')

      if (seenPairKeys.has(pairKey)) continue
      if (
        passedPairKeys.has(pairKey) ||
        passedPairKeys.has(`dup_${pairKey}`) ||
        passedSlugKeys.has(slugKey)
      ) {
        continue // Skip because admin passed this pair as legitimate variants!
      }

      const sim = calculateSimilarity(postA.title, postB.title)

      if (sim >= 80) {
        seenPairKeys.add(pairKey)
        duplicatePairs.push({
          id: `dup_${pairKey}`,
          similarity: sim,
          matchReason:
            sim === 100
              ? 'Exact duplicate model detected'
              : `${sim}% token match & specs model similarity`,
          primary: {
            id: postA.id,
            title: postA.title,
            slug: postA.slug,
            status: postA.status,
            createdAt: postA.createdAt,
            categoryName: postA.categories[0]?.category?.name || 'Uncategorized',
          },
          secondary: {
            id: postB.id,
            title: postB.title,
            slug: postB.slug,
            status: postB.status,
            createdAt: postB.createdAt,
            categoryName: postB.categories[0]?.category?.name || 'Uncategorized',
          },
        })
      }
    }
  }

  return duplicatePairs.sort((a, b) => b.similarity - a.similarity)
}

/**
 * Creates an in-app Notification for admins when a duplicate import is blocked.
 */
export async function recordDuplicateNotification(
  attemptedName: string,
  existingPost: { id: string; title: string; slug: string },
  sourceMode: 'SINGLE' | 'BULK' = 'SINGLE'
) {
  try {
    const adminUser = await prisma.user.findFirst({
      where: { role: { in: ['SUPER_ADMIN', 'ADMIN'] } },
      orderBy: { createdAt: 'asc' },
    })

    if (!adminUser) return

    await prisma.notification.create({
      data: {
        userId: adminUser.id,
        type: 'DUPLICATE_PREVENTED',
        title: `⚠️ Duplicate Prevented: ${attemptedName}`,
        message: `Import attempt for "${attemptedName}" (${sourceMode} mode) was automatically blocked because "${existingPost.title}" already exists at /posts/${existingPost.slug}. Review in Duplicate Manager.`,
        entityType: 'POST',
        entityId: existingPost.id,
        isRead: false,
      },
    })
  } catch (err: any) {
    console.warn('Failed to record duplicate notification:', err.message)
  }
}
