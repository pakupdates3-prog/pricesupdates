import { requireAdmin } from '@/lib/require-admin'
import { NextResponse } from 'next/server'
import {
  getYearRolloverConfig,
  saveYearRolloverConfig,
  scanOutdatedYearPosts,
  batchUpdatePostYearsInDb,
} from '@/lib/seo/year-rollover'

export const dynamic = 'force-dynamic'

export async function GET() {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const config = await getYearRolloverConfig()
    const scan = await scanOutdatedYearPosts()

    return NextResponse.json({
      success: true,
      currentYear: scan.currentYear,
      config,
      categories: scan.categories,
    })
  } catch (err: any) {
    console.error('Error fetching year rollover settings:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const __auth = await requireAdmin()
  if (!__auth.ok) return __auth.response

  try {
    const body = await req.json()
    const { action } = body

    if (action === 'save_config') {
      const { enabled, autoRollCategories, fixedCategories, allowDynamicRuntime } = body
      const updated = await saveYearRolloverConfig({
        enabled: enabled !== undefined ? Boolean(enabled) : true,
        autoRollCategories: Array.isArray(autoRollCategories) ? autoRollCategories : [],
        fixedCategories: Array.isArray(fixedCategories) ? fixedCategories : [],
        allowDynamicRuntime: allowDynamicRuntime !== undefined ? Boolean(allowDynamicRuntime) : true,
      })

      return NextResponse.json({
        success: true,
        message: 'Year rollover configuration saved successfully.',
        config: updated,
      })
    }

    if (action === 'batch_sync') {
      const { categorySlugs, sourceYear, targetYear } = body
      if (!Array.isArray(categorySlugs) || categorySlugs.length === 0) {
        return NextResponse.json(
          { success: false, error: 'Please select at least one category to update.' },
          { status: 400 }
        )
      }

      const result = await batchUpdatePostYearsInDb(
        categorySlugs,
        parseInt(sourceYear, 10),
        parseInt(targetYear, 10)
      )

      return NextResponse.json({
        success: true,
        message: `Successfully updated ${result.updatedCount} posts from year ${result.sourceYear} to ${result.targetYear}.`,
        result,
      })
    }

    return NextResponse.json({ success: false, error: 'Invalid action provided.' }, { status: 400 })
  } catch (err: any) {
    console.error('Error in year rollover API:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
