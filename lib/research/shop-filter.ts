/**
 * Separates information sites (reviews, specs, price trackers) from shops (sell things).
 * Shops are not used as content sources: only their spec table may be used.
 */

const SHOP_DOMAINS = [
  'amazon.', 'ebay.', 'aliexpress.', 'alibaba.', 'walmart.', 'bestbuy.', 'target.com', 'newegg.',
  'daraz.', 'olx.', 'flipkart.', 'noon.com', 'jumia.', 'shopee.', 'lazada.', 'temu.', 'etsy.',
  'homeshopping.pk', 'shophive.', 'telemart.', 'priceoye.', 'mega.pk', 'czone.', 'paklap.',
  'laptop.pk', 'techmarkets.', 'pakistanmobiles.', 'mobilemall.', 'ishopping.', 'goto.com.pk',
  'carrefour.', 'extra.com', 'jarir.', 'sharafdg.', 'ubuy.', 'backmarket.', 'swappa.', 'gazelle.',
  'cdw.com', 'bhphotovideo.', 'adorama.', 'mediamarkt.', 'currys.', 'argos.', 'johnlewis.',
  'myntra.', 'snapdeal.', 'croma.', 'reliancedigital.', 'tatacliq.', 'shopify.', 'woocommerce.',
  'store.', 'shop.', 'buy.', 'mall.',
]

const SHOP_URL_HINTS = /\/(product|products|shop|store|cart|checkout|buy|dp)(\/|\?|$)|[?&](add-to-cart|add_to_cart)=/i

// A shop is NOT an information site even if it has a "reviews" tab.
const SHOP_TEXT_SIGNALS = [
  'add to cart', 'add to basket', 'buy now', 'order now', 'checkout', 'cash on delivery',
  'free delivery', 'free shipping', 'in stock', 'out of stock', 'add to wishlist', 'shop now',
]

const GENERIC_SHOP_LABELS = new Set(['store', 'shop', 'buy', 'mall'])

export function isShopDomain(domain: string): boolean {
  const d = (domain || '').toLowerCase().replace(/^www\./, '')
  const labels = d.split('.')
  return SHOP_DOMAINS.some((p) => {
    if (p.endsWith('.')) {
      const brand = p.slice(0, -1)
      // generic words only count when they are the first label (store.example.com), brands anywhere
      return GENERIC_SHOP_LABELS.has(brand) ? labels[0] === brand : labels.includes(brand)
    }
    return d === p || d.endsWith('.' + p)
  })
}

export function looksLikeShopUrl(url: string): boolean {
  return SHOP_URL_HINTS.test(url)
}

export function shopSignalCount(text: string): number {
  const t = (text || '').toLowerCase()
  return SHOP_TEXT_SIGNALS.reduce((n, s) => n + (t.split(s).length - 1), 0)
}

/** Sentence-level filter: remove selling language from collected text. */
export function isSellingSentence(sentence: string): boolean {
  return /\b(add to cart|buy now|order now|checkout|cash on delivery|free (?:delivery|shipping)|in stock|out of stock|shop now|limited offer|hurry|coupon|promo code|click here to buy|whatsapp us|call (?:now|us) to order)\b/i.test(sentence)
}

/** Headings that belong to selling / shop UI, never to an information article. */
export function isShopHeading(text: string): boolean {
  return /\b(buy|order|shop|cart|checkout|delivery|shipping|where to buy|add to|coupon|discount code|deal of the day|installment plan|emi|cash on delivery|seller|sellers|retailer|retailers|dealers?)\b/i.test(text)
}

/** Final decision for a result BEFORE fetching: true = treat as shop. */
export function isShopResult(url: string, domain: string): boolean {
  return isShopDomain(domain) || looksLikeShopUrl(url)
}
