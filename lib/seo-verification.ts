/**
 * Search-engine / platform site-verification support.
 * Admins paste either the bare code or the whole <meta> tag the engine gives them;
 * we store only the validated code and render it as a proper <meta> tag in <head>.
 */

export interface VerificationEngine {
  id: string
  label: string
  /** <meta name="..."> the engine looks for */
  metaName: string
  /** key in the `settings` table */
  settingKey: string
  placeholder: string
  consoleUrl: string
  note?: string
}

export const VERIFICATION_ENGINES: VerificationEngine[] = [
  {
    id: 'google',
    label: 'Google Search Console',
    metaName: 'google-site-verification',
    settingKey: 'seo_verify_google',
    placeholder: 'e.g. aBc123... (or paste the full <meta> tag)',
    consoleUrl: 'https://search.google.com/search-console',
    note: 'Google Search, Discover, News. Choose "HTML tag" as the verification method.',
  },
  {
    id: 'bing',
    label: 'Bing Webmaster Tools',
    metaName: 'msvalidate.01',
    settingKey: 'seo_verify_bing',
    placeholder: 'e.g. 1A2B3C4D... (or paste the full <meta> tag)',
    consoleUrl: 'https://www.bing.com/webmasters',
    note: 'Bing also powers Yahoo, AOL, DuckDuckGo and Ecosia results — verifying Bing covers them all.',
  },
  {
    id: 'yandex',
    label: 'Yandex Webmaster',
    metaName: 'yandex-verification',
    settingKey: 'seo_verify_yandex',
    placeholder: 'e.g. 4a5b6c7d8e9f0a1b',
    consoleUrl: 'https://webmaster.yandex.com',
  },
  {
    id: 'baidu',
    label: 'Baidu Webmaster',
    metaName: 'baidu-site-verification',
    settingKey: 'seo_verify_baidu',
    placeholder: 'e.g. codeva-AbCdEf123',
    consoleUrl: 'https://ziyuan.baidu.com',
  },
  {
    id: 'naver',
    label: 'Naver Search Advisor',
    metaName: 'naver-site-verification',
    settingKey: 'seo_verify_naver',
    placeholder: 'e.g. 0123456789abcdef...',
    consoleUrl: 'https://searchadvisor.naver.com',
  },
  {
    id: 'seznam',
    label: 'Seznam Webmaster',
    metaName: 'seznam-wmt',
    settingKey: 'seo_verify_seznam',
    placeholder: 'e.g. AbCdEf123',
    consoleUrl: 'https://search.seznam.cz/webmaster',
  },
  {
    id: 'pinterest',
    label: 'Pinterest',
    metaName: 'p:domain_verify',
    settingKey: 'seo_verify_pinterest',
    placeholder: 'e.g. 0123456789abcdef...',
    consoleUrl: 'https://www.pinterest.com/settings/claimed',
  },
  {
    id: 'facebook',
    label: 'Facebook / Meta domain',
    metaName: 'facebook-domain-verification',
    settingKey: 'seo_verify_facebook',
    placeholder: 'e.g. abcdef0123456789...',
    consoleUrl: 'https://business.facebook.com/settings/owned-domains',
  },
]

/** Settings key holding extra <meta name content> tags: JSON [{name, content}] */
export const CUSTOM_META_KEY = 'seo_custom_meta'
/** Settings key holding verification files: JSON [{name, content}] */
export const VERIFY_FILES_KEY = 'seo_verify_files'

export const SEO_SETTING_KEYS = [
  ...VERIFICATION_ENGINES.map((e) => e.settingKey),
  CUSTOM_META_KEY,
  VERIFY_FILES_KEY,
  'seo_site_title',
  'seo_default_description',
]

const CODE_RE = /^[A-Za-z0-9_\-.:=+/]{4,256}$/
const META_NAME_RE = /^[A-Za-z0-9_.:\-]{2,80}$/

/** Accepts a bare code or a pasted <meta ... content="CODE" /> tag. Returns '' for empty, null if invalid. */
export function extractVerificationCode(input: string): string | null {
  let v = (input || '').trim()
  if (!v) return ''
  const m = v.match(/content\s*=\s*["']([^"']+)["']/i)
  if (m) v = m[1].trim()
  // Google sometimes shows "google-site-verification=CODE" (DNS TXT style)
  v = v.replace(/^google-site-verification=/i, '').replace(/^msvalidate\.01=/i, '')
  return CODE_RE.test(v) ? v : null
}

export interface MetaTag {
  name: string
  content: string
}

/** Parse pasted <meta name="x" content="y"> tags (one or many) into safe name/content pairs. */
export function parseMetaTags(input: string): MetaTag[] {
  const out: MetaTag[] = []
  const tagRe = /<meta\b[^>]*>/gi
  for (const tag of input.match(tagRe) || []) {
    const name = tag.match(/\bname\s*=\s*["']([^"']+)["']/i)?.[1]
    const content = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i)?.[1]
    if (name && content !== undefined && META_NAME_RE.test(name) && content.length <= 512) {
      out.push({ name, content })
    }
  }
  return out
}

export interface VerifyFile {
  name: string
  content: string
}

/** File names engines ask for. Kept strict so only verification-style files can be served. */
export const VERIFY_FILE_NAME_RE =
  /^(google[a-zA-Z0-9]{8,40}\.html|BingSiteAuth\.xml|yandex_[a-zA-Z0-9]{8,40}\.html|baidu_verify_[a-zA-Z0-9]{6,40}\.html|naver[a-zA-Z0-9]{8,60}\.html|pinterest-[a-zA-Z0-9]{4,40}\.html)$/

export function isValidVerifyFileName(name: string): boolean {
  return VERIFY_FILE_NAME_RE.test(name)
}

export function safeJson<T>(value: string | undefined | null, fallback: T): T {
  if (!value) return fallback
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}
