import Link from 'next/link'

export interface BrandTile { name: string; href: string; active?: boolean }

// a steady colour per brand name, so every tile has its own look without needing logo files
function hue(name: string) {
  let h = 0
  for (const ch of name.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) % 360
  return h
}
const initials = (name: string) => {
  const w = name.replace(/[^A-Za-z0-9 ]/g, '').trim().split(/\s+/)
  return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '?').slice(0, 2)).toUpperCase()
}

/** Brand directory in the style of phone-spec websites: a grid of tiles (badge + brand name). */
export function BrandGrid({ tiles, size = 'lg' }: { tiles: BrandTile[]; size?: 'lg' | 'sm' }) {
  return (
    <div className={`grid gap-2.5 sm:gap-3 ${size === 'lg' ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7' : 'grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8'}`}>
      {tiles.map((t) => {
        const h = hue(t.name)
        return (
          <Link
            key={t.href + t.name}
            href={t.href}
            className={`group flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition-all hover:-translate-y-0.5 hover:shadow-md ${
              t.active ? 'border-primary bg-primary/5 shadow-sm' : 'border-border bg-card hover:border-primary/40'
            }`}
          >
            <span
              className={`flex items-center justify-center rounded-full font-extrabold text-white shadow-inner ${size === 'lg' ? 'h-12 w-12 text-base' : 'h-10 w-10 text-sm'}`}
              style={{ background: `linear-gradient(135deg, hsl(${h} 70% 48%), hsl(${(h + 40) % 360} 70% 38%))` }}
              aria-hidden="true"
            >
              {initials(t.name)}
            </span>
            <span className={`font-semibold leading-tight ${t.active ? 'text-primary' : 'text-foreground'} ${size === 'lg' ? 'text-xs sm:text-sm' : 'text-xs'}`}>{t.name}</span>
          </Link>
        )
      })}
    </div>
  )
}
