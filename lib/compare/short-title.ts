/**
 * Short keyword titles for laptop comparisons, e.g.
 * "i7 Laptop 13th Gen HP Victus 15 FA2391TX vs Ryzen 5 Laptop Lenovo IdeaPad Slim 3".
 * (No imports here on purpose, so scripts can load this file directly.)
 */
const BRANDS: Record<string, string> = { LENOVO: 'Lenovo', ACER: 'Acer', ASUS: 'Asus', DELL: 'Dell', APPLE: 'Apple', NITRO: 'Nitro' }
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`

/** the laptop as people search for it: processor, generation, then the model name */
export function laptopKeyword(title: string, processor = ''): string {
  const text = `${title} ${processor}`
  let chip = ''
  let gen = ''
  let m: RegExpMatchArray | null
  if ((m = text.match(/\bUltra\s*([579])\b/i))) chip = `Core Ultra ${m[1]}`
  else if ((m = text.match(/\bRyzen\s*(?:AI\s*)?([3579])\b/i))) chip = `Ryzen ${m[1]}`
  else if ((m = text.match(/\bi([3579])(?=[\s-]|$)/i))) chip = `i${m[1]}`
  else if ((m = text.match(/\bCore\s*([3579])\b/i))) chip = `Core ${m[1]}`
  else if ((m = text.match(/\bApple\s*(M\d)\b|\b(M\d)\s*(?:Pro|Max|chip)\b/i))) chip = (m[1] || m[2]).toUpperCase()
  else if ((m = text.match(/\b(Celeron|Pentium|Snapdragon)\b/i))) chip = m[1]

  if (/^i\d$/.test(chip)) {
    const said = text.match(/\b(\d{1,2})(?:st|nd|rd|th)\s*Gen/i)
    // otherwise it is in the model number: i7-13620H is 13th, i5-1235U is 12th, i5-8250U is 8th
    const num = text.match(/\bi[3579][\s-]+(\d{4,5})/i)?.[1]
    const n = said ? Number(said[1]) : num ? (num.length === 5 || num.startsWith('1') ? Number(num.slice(0, 2)) : Number(num[0])) : 0
    if (n) gen = `${ordinal(n)} Gen`
  }

  // the model name is what stands before the processor and memory details; long part numbers are left out
  const model = title
    .split(/\b(?:Intel|Core|Ultra|Ryzen|AMD|Celeron|Pentium|Snapdragon|i[3579](?=[\s-])|\d{1,2}(?:st|nd|rd|th)\s+Gen|\d+\s?GB)\b/i)[0]
    .trim()
    .split(/\s+/)
    .filter((w, i) => i < 2 || !/^(?=.*\d)[A-Z0-9-]{10,}$/i.test(w))
    .slice(0, 5)
    .map((w) => BRANDS[w] || w)
    .join(' ')

  return [chip && `${chip} Laptop`, gen, model].filter(Boolean).join(' ')
}

export const laptopComparisonTitle = (a: { title: string; processor?: string }, b: { title: string; processor?: string }) =>
  `${laptopKeyword(a.title, a.processor)} vs ${laptopKeyword(b.title, b.processor)}`
