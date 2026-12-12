/** Serialise structured data for a <script type="application/ld+json"> tag without allowing a "</script>" breakout. */
const LS = String.fromCharCode(0x2028)
const PS = String.fromCharCode(0x2029)

export function jsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .split(LS).join('\\u2028')
    .split(PS).join('\\u2029')
}
