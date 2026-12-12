import { cn } from '@/lib/utils'

/**
 * Pricesupdates brand mark: a rounded tile with a rising price line,
 * an arrow head and a price-tag dot.
 */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Pricesupdates"
      className={cn('shrink-0', className)}
    >
      <defs>
        <linearGradient id="pu-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2563EB" />
          <stop offset="1" stopColor="#4F46E5" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#pu-bg)" />
      {/* bars */}
      <rect x="13" y="38" width="7" height="12" rx="2" fill="white" fillOpacity="0.45" />
      <rect x="23" y="31" width="7" height="19" rx="2" fill="white" fillOpacity="0.65" />
      <rect x="33" y="35" width="7" height="15" rx="2" fill="white" fillOpacity="0.45" />
      {/* rising price line */}
      <path
        d="M12 40 L25 28 L35 33 L50 16"
        stroke="white"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* arrow head */}
      <path
        d="M41 16 H50 V25"
        stroke="white"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* price-tag dot */}
      <circle cx="50" cy="48" r="5" fill="#FBBF24" />
      <circle cx="50" cy="48" r="1.8" fill="#4F46E5" />
    </svg>
  )
}

interface LogoProps {
  /** Mark size in px */
  size?: number
  /** Show "Price Intelligence" line under the name */
  tagline?: string | null
  /** "dark" renders the wordmark in white for dark backgrounds */
  variant?: 'default' | 'dark'
  className?: string
  textClassName?: string
}

export function Logo({ size = 36, tagline, variant = 'default', className, textClassName }: LogoProps) {
  const base = variant === 'dark' ? 'text-white' : 'text-foreground'
  const accent = variant === 'dark' ? 'text-blue-400' : 'text-primary'
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark size={size} />
      <span className="flex flex-col">
        <span className={cn('font-extrabold tracking-tight leading-none', base, textClassName ?? 'text-lg')}>
          Prices<span className={accent}>updates</span>
        </span>
        {tagline ? (
          <span
            className={cn(
              'mt-1 text-[10px] font-medium tracking-wide',
              variant === 'dark' ? 'text-blue-300' : 'text-muted-foreground'
            )}
          >
            {tagline}
          </span>
        ) : null}
      </span>
    </span>
  )
}
