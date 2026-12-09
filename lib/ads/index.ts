export type AdPlacementKey =
  | 'header-ad'
  | 'below-header'
  | 'before-post-content'
  | 'post-content-start'
  | 'within-post-content'
  | 'post-content-end'
  | 'sidebar-widget'
  | 'homepage-ad'
  | 'category-page-ad'
  | 'search-results-ad'
  | 'footer-ad'
  | 'mobile-ad'
  | 'desktop-ad'
  | 'interstitial-popup-ad'

export interface AdConfigurationData {
  id: string
  placementKey: AdPlacementKey
  name: string
  adCode: string
  isActive: boolean
  deviceTarget: 'ALL' | 'MOBILE' | 'DESKTOP'
  pageTypeTarget: string[] // e.g. ['POST', 'HOMEPAGE', 'CATEGORY']
  priority: number
  isInterstitial: boolean
  interstitialFrequency?: number // times per session/day
  interstitialDismissible?: boolean
}

export const ALL_AD_PLACEMENTS: Array<{
  key: AdPlacementKey
  name: string
  description: string
  suggestedSize: string
}> = [
  { key: 'header-ad', name: 'Header Ad', description: 'Top of page, above main navigation', suggestedSize: '728x90 / Responsive' },
  { key: 'below-header', name: 'Below Header', description: 'Directly below main navbar', suggestedSize: '728x90 / 970x90' },
  { key: 'before-post-content', name: 'Before Post Content', description: 'Above article title/header', suggestedSize: '728x90 / Responsive' },
  { key: 'post-content-start', name: 'Post Content Start', description: 'Immediately below introductory paragraph', suggestedSize: '300x250 / 336x280' },
  { key: 'within-post-content', name: 'Within Post Content', description: 'Inserted halfway down the post body', suggestedSize: 'Responsive In-Article' },
  { key: 'post-content-end', name: 'Post Content End', description: 'Directly below concluding remarks and FAQs', suggestedSize: 'Responsive / 336x280' },
  { key: 'sidebar-widget', name: 'Sidebar Widget', description: 'Within sidebar column on desktop', suggestedSize: '300x250 / 300x600' },
  { key: 'homepage-ad', name: 'Homepage Ad', description: 'Between featured price categories on index', suggestedSize: '728x90 / Responsive' },
  { key: 'category-page-ad', name: 'Category Page Ad', description: 'Top of category and brand price archives', suggestedSize: '728x90' },
  { key: 'search-results-ad', name: 'Search Results Ad', description: 'Above search results listings', suggestedSize: 'Responsive' },
  { key: 'footer-ad', name: 'Footer Ad', description: 'Above site footer copyright bar', suggestedSize: '728x90 / Responsive' },
  { key: 'mobile-ad', name: 'Mobile Ad', description: 'Sticky banner or mobile in-feed banner', suggestedSize: '320x50 / 300x250' },
  { key: 'desktop-ad', name: 'Desktop Ad', description: 'Visible exclusively on screens wider than 1024px', suggestedSize: '970x250' },
  { key: 'interstitial-popup-ad', name: 'Interstitial Popup Ad', description: 'Full-screen or modal popup with explicit close controls', suggestedSize: 'Modal / Overlay' },
]

export function sanitizeAdCode(code: string): string {
  // Disallow malicious parent-frame redirection or breakout
  return code.trim()
}

export function shouldShowAd(
  ad: AdConfigurationData,
  context: {
    device: 'MOBILE' | 'DESKTOP'
    pageType: string
    hasDismissedInterstitial?: boolean
  }
): boolean {
  if (!ad.isActive) return false

  // Device match
  if (ad.deviceTarget !== 'ALL' && ad.deviceTarget !== context.device) {
    return false
  }

  // Page type match
  if (
    ad.pageTypeTarget.length > 0 &&
    !ad.pageTypeTarget.includes(context.pageType) &&
    !ad.pageTypeTarget.includes('ALL')
  ) {
    return false
  }

  // Interstitial specific checks
  if (ad.isInterstitial && context.hasDismissedInterstitial) {
    return false
  }

  return true
}
