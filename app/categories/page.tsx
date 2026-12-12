import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import prisma from '@/lib/db'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { AdBanner } from '@/components/frontend/ad-banner'
import {
  CategoriesDirectoryView,
  RootCategoryItem,
  SubCategoryItem,
} from '@/components/frontend/categories-directory-view'
import { ChevronRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'All Categories & Sub-Categories Directory | Pricesupdates',
  description:
    'Browse our comprehensive price intelligence index across 13 core sectors and 238+ sub-categories including Mobiles, Laptops, Cars, Solar Power, Batteries, Restaurants, Hotels, Hostels, and more.',
  alternates: { canonical: '/categories' },
}

interface CategoriesPageProps {
  searchParams?: {
    q?: string
  }
}

// Helper to determine sector
function getCategorySector(slug: string): 'tech' | 'vehicles' | 'power' | 'hospitality' | 'lifestyle' | 'appliances' {
  switch (slug) {
    case 'electronics':
    case 'computing':
    case 'gaming':
      return 'tech'
    case 'automotive':
      return 'vehicles'
    case 'power':
    case 'batteries':
    case 'water-pumps':
      return 'power'
    case 'appliances':
      return 'appliances'
    case 'restaurants':
    case 'hotels':
    case 'hostels':
      return 'hospitality'
    case 'celebrities':
    case 'names':
      return 'lifestyle'
    default:
      return 'tech'
  }
}

// Helper to get direct destination link for subcategories
function getSubCategoryLink(parentSlug: string, subSlug: string, subName: string) {
  if (parentSlug === 'restaurants') {
    if (subSlug.startsWith('restaurants-') && !subSlug.includes('-karachi') && !subSlug.includes('-lahore')) {
      return `/restaurants?country=${encodeURIComponent(subName)}`
    }
    return `/categories/${subSlug}`
  }
  if (parentSlug === 'hotels') {
    if (subSlug.startsWith('hotels-') && !subSlug.includes('-karachi') && !subSlug.includes('-lahore')) {
      return `/hotels?country=${encodeURIComponent(subName)}`
    }
    return `/categories/${subSlug}`
  }
  if (parentSlug === 'hostels') {
    if (subSlug.startsWith('hostels-') && !subSlug.includes('-karachi') && !subSlug.includes('-lahore')) {
      return `/hostels?country=${encodeURIComponent(subName)}`
    }
    return `/categories/${subSlug}`
  }
  return `/categories/${subSlug}`
}

export default async function CategoriesDirectoryPage({ searchParams }: CategoriesPageProps) {
  const initialSearchQuery = searchParams?.q?.trim() || ''

  // 1. Fetch all active root categories with their sub-categories
  const rootCategoriesData = await prisma.category.findMany({
    where: {
      parentId: null,
      isActive: true,
    },
    include: {
      children: {
        where: { isActive: true },
        orderBy: { name: 'asc' },
        include: {
          children: {
            where: { isActive: true },
            orderBy: { name: 'asc' },
          },
        },
      },
    },
    orderBy: { name: 'asc' },
  })

  // 2. Fetch all sub-categories flattened for the A-Z directory
  const allSubCategoriesData = await prisma.category.findMany({
    where: {
      parentId: { not: null },
      isActive: true,
    },
    include: {
      parent: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      _count: {
        select: {
          posts: true,
        },
      },
    },
    orderBy: { name: 'asc' },
  })

  // 3. Format Root Categories
  const rootCategories: RootCategoryItem[] = rootCategoriesData.map((cat) => {
    const targetLink =
      cat.slug === 'restaurants'
        ? '/restaurants'
        : cat.slug === 'hotels'
        ? '/hotels'
        : cat.slug === 'hostels'
        ? '/hostels'
        : `/categories/${cat.slug}`

    const children: SubCategoryItem[] = (cat.children || []).map((sub) => ({
      id: sub.id,
      name: sub.name,
      slug: sub.slug,
      parentName: cat.name,
      parentSlug: cat.slug,
      targetLink: getSubCategoryLink(cat.slug, sub.slug, sub.name),
      postCount: 0,
    }))

    return {
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      sector: getCategorySector(cat.slug),
      targetLink,
      postCount: 0,
      children,
    }
  })

  // 4. Format All Sub-Categories
  const allSubCategories: SubCategoryItem[] = allSubCategoriesData.map((sub) => ({
    id: sub.id,
    name: sub.name,
    slug: sub.slug,
    parentName: sub.parent?.name || 'Category',
    parentSlug: sub.parent?.slug || '',
    targetLink: getSubCategoryLink(sub.parent?.slug || '', sub.slug, sub.name),
    postCount: sub._count.posts,
  }))

  const totalRoots = rootCategories.length
  const totalSubs = allSubCategories.length

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <FrontendHeader />

      <main className="flex-1 py-6 sm:py-10">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center text-xs text-muted-foreground space-x-1.5">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-semibold">Categories Directory</span>
          </nav>

          <AdBanner placement="header-ad" />

          {/* Interactive Categories Client View */}
          <CategoriesDirectoryView
            rootCategories={rootCategories}
            allSubCategories={allSubCategories}
            totalRoots={totalRoots}
            totalSubs={totalSubs}
            initialSearchQuery={initialSearchQuery}
          />

          <AdBanner placement="footer-ad" />
        </div>
      </main>

      <FrontendFooter />
    </div>
  )
}
