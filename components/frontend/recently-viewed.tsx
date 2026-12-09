'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { History, X, ChevronUp, ChevronDown, Trash2, ArrowRight } from 'lucide-react'

export interface ViewedItem {
  slug: string
  title: string
  category?: string
  imageUrl?: string | null
  price?: string | null
  timestamp: number
}

const STORAGE_KEY = 'priceiq_recently_viewed'
const MAX_ITEMS = 8

export function RecentlyViewedBar({ currentPost }: { currentPost?: ViewedItem }) {
  const pathname = usePathname()
  const [items, setItems] = React.useState<ViewedItem[]>([])
  const [isOpen, setIsOpen] = React.useState(false)
  const [isDismissed, setIsDismissed] = React.useState(false)

  // 1. Save current post if on a post page
  React.useEffect(() => {
    if (typeof window === 'undefined') return

    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      let stored: ViewedItem[] = raw ? JSON.parse(raw) : []

      if (currentPost && currentPost.slug) {
        // Remove duplicate if already present
        stored = stored.filter((i) => i.slug !== currentPost.slug)
        // Prepend current post
        stored.unshift({
          ...currentPost,
          timestamp: Date.now(),
        })
        // Cap to MAX_ITEMS
        stored = stored.slice(0, MAX_ITEMS)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
      }

      setItems(stored)
    } catch (e) {
      console.warn('Recently viewed storage error:', e)
    }
  }, [currentPost, pathname])

  // Clear history
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      localStorage.removeItem(STORAGE_KEY)
      setItems([])
      setIsOpen(false)
    } catch (e) {}
  }

  // Filter out the item currently being viewed so it doesn't redundantly link to itself
  const displayItems = items.filter((i) => !currentPost || i.slug !== currentPost.slug)

  if (displayItems.length === 0 || isDismissed) {
    return null
  }

  return (
    <aside aria-label="Recently viewed products" className="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-32px)]">
      {isOpen ? (
        /* EXPANDED BAR */
        <div className="w-full sm:w-[480px] md:w-[580px] bg-card/95 backdrop-blur-md border border-border/80 rounded-2xl shadow-2xl p-4 space-y-3 animate-in slide-in-from-bottom-3 duration-200 text-foreground">
          {/* Header */}
          <div className="flex items-center justify-between border-b pb-2.5">
            <div className="flex items-center space-x-2">
              <History className="h-4 w-4 text-primary" />
              <span className="text-xs font-bold text-foreground">
                Recently Viewed by You ({displayItems.length})
              </span>
            </div>
            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={handleClear}
                className="text-[11px] text-muted-foreground hover:text-rose-500 flex items-center gap-1 px-2 py-1 rounded hover:bg-muted transition"
                title="Clear all viewed history"
              >
                <Trash2 className="h-3 w-3" />
                <span>Clear</span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 text-muted-foreground hover:text-foreground rounded hover:bg-muted transition"
                title="Minimize"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsDismissed(true)}
                className="p-1 text-muted-foreground hover:text-foreground rounded hover:bg-muted transition"
                title="Dismiss"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Carousel */}
          <div className="flex gap-3 overflow-x-auto pb-1 pt-1 no-scrollbar">
            {displayItems.map((item) => (
              <Link
                key={item.slug}
                href={`/posts/${item.slug}`}
                className="shrink-0 w-36 sm:w-40 rounded-xl border border-border/70 bg-background/80 hover:bg-muted/50 hover:border-primary/50 transition-all p-2.5 flex flex-col justify-between group shadow-xs"
              >
                <div className="aspect-video w-full rounded-lg bg-muted/60 overflow-hidden mb-2 relative">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                      📱
                    </div>
                  )}
                  {item.category && (
                    <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[9px] px-1.5 py-0.2 rounded font-medium">
                      {item.category}
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                    {item.title}
                  </h4>
                  {item.price && (
                    <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                      {item.price}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        /* MINIMIZED FLOATING PILL BUTTON */
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="bg-card/95 hover:bg-card text-foreground border border-border/80 shadow-lg hover:shadow-xl rounded-full px-3.5 py-2 flex items-center space-x-2 text-xs font-semibold backdrop-blur-md transition-all group hover:border-primary/50"
        >
          <History className="h-3.5 w-3.5 text-primary group-hover:rotate-45 transition-transform" />
          <span>Recently Viewed</span>
          <span className="bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.2 rounded-full">
            {displayItems.length}
          </span>
          <ChevronUp className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground" />
        </button>
      )}
    </aside>
  )
}
