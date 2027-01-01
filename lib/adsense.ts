/** Settings key holding the AdSense publisher id ("ca-pub-..."), set in Admin > Advertisements */
export const ADSENSE_KEY = 'adsense_client'

/** Accepts the full AdSense <script> or <meta> code, or the bare id. Returns '' when there is no valid id in it. */
export function adsenseClientId(input: string | null | undefined): string {
  const m = (input || '').match(/\b(?:ca-)?pub-(\d{16})\b/)
  return m ? `ca-pub-${m[1]}` : ''
}
