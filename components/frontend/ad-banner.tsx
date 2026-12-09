'use client'

import * as React from 'react'
import { X } from 'lucide-react'
import { AdPlacementKey } from '@/lib/ads'

interface AdBannerProps {
  placement: AdPlacementKey
  className?: string
}

export function AdBanner({ placement, className = '' }: AdBannerProps) {
  const [ad, setAd] = React.useState<any | null>(null)
  const [showInterstitial, setShowInterstitial] = React.useState(false)

  React.useEffect(() => {
    fetch(`/api/ads?placement=${placement}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.ad && data.ad.isActive) {
          setAd(data.ad)

          if (data.ad.isInterstitial) {
            const dismissed = sessionStorage.getItem(`ad_dismissed_${data.ad.id}`)
            if (!dismissed) {
              // Delay popup slightly to avoid abrupt pop
              setTimeout(() => {
                setShowInterstitial(true)
              }, 3000)
            }
          }
        }
      })
      .catch(() => {})
  }, [placement])

  if (!ad) return null

  // Handle interstitial popup overlay
  if (ad.isInterstitial) {
    if (!showInterstitial) return null

    const handleDismiss = () => {
      setShowInterstitial(false)
      sessionStorage.setItem(`ad_dismissed_${ad.id}`, 'true')
    }

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-in fade-in duration-200">
        <div className="relative w-full max-w-lg rounded-xl bg-background p-6 shadow-2xl border border-border">
          {ad.interstitialDismissible && (
            <button
              onClick={handleDismiss}
              className="absolute right-3 top-3 rounded-full bg-muted p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition focus:outline-none"
              title="Close Ad"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <div className="text-[10px] uppercase font-semibold text-muted-foreground mb-3 tracking-wider text-center">
            Advertisement
          </div>
          <div
            className="flex items-center justify-center overflow-hidden min-h-[250px]"
            dangerouslySetInnerHTML={{ __html: ad.adCode }}
          />
        </div>
      </div>
    )
  }

  // Standard in-page ad unit
  return (
    <div className={`ad-placement-container my-6 w-full text-center overflow-hidden ${className}`}>
      <div className="text-[9px] uppercase font-medium text-muted-foreground/60 mb-1 tracking-wider">
        Advertisement
      </div>
      <div
        className="inline-block max-w-full overflow-hidden"
        dangerouslySetInnerHTML={{ __html: ad.adCode }}
      />
    </div>
  )
}
