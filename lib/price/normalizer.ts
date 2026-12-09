export interface NormalizedPrice {
  amount: number
  currencyCode: string
  sourceUrl?: string
  seller?: string
  confidence: number
  tier: 'TIER1' | 'TIER2' | 'TIER3'
}

export interface PriceConflict {
  currencyCode: string
  amounts: number[]
  variancePercentage: number
  resolutionSuggestion: string
}

export interface AnomalyReport {
  isSuspicious: boolean
  percentageChange: number
  severity: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH'
  reason?: string
}

export function normalizeCurrencyCode(raw: string): string {
  const clean = raw.trim().toUpperCase()
  if (clean === '$' || clean === 'US$' || clean === 'USD') return 'USD'
  if (clean === 'RS' || clean === 'RS.' || clean === 'PKR') return 'PKR'
  if (clean === '₹' || clean === 'INR') return 'INR'
  if (clean === '€' || clean === 'EUR') return 'EUR'
  if (clean === '£' || clean === 'GBP') return 'GBP'
  if (clean === 'AED' || clean === 'DHS') return 'AED'
  if (clean === 'SAR' || clean === 'SR') return 'SAR'
  if (clean === 'CAD' || clean === 'C$') return 'CAD'
  if (clean === 'AUD' || clean === 'A$') return 'AUD'
  return clean
}

export function normalizeAmount(raw: string | number): number | null {
  if (typeof raw === 'number') {
    return isNaN(raw) || raw <= 0 ? null : Math.round(raw * 100) / 100
  }
  const cleaned = raw.replace(/[^0-9.]/g, '')
  const val = parseFloat(cleaned)
  return isNaN(val) || val <= 0 ? null : Math.round(val * 100) / 100
}

export function detectPriceAnomaly(
  previousPrice: number,
  newPrice: number,
  thresholdPercentage = 30
): AnomalyReport {
  if (previousPrice <= 0 || newPrice <= 0) {
    return { isSuspicious: false, percentageChange: 0, severity: 'NONE' }
  }

  const diff = Math.abs(newPrice - previousPrice)
  const changePercent = Math.round((diff / previousPrice) * 100)

  if (changePercent < thresholdPercentage) {
    return { isSuspicious: false, percentageChange: changePercent, severity: 'NONE' }
  }

  let severity: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW'
  if (changePercent >= 70) severity = 'HIGH'
  else if (changePercent >= 45) severity = 'MEDIUM'

  const direction = newPrice > previousPrice ? 'increase' : 'drop'
  return {
    isSuspicious: true,
    percentageChange: changePercent,
    severity,
    reason: `Unusual ${changePercent}% price ${direction} detected (from ${previousPrice} to ${newPrice}). Verify source authenticity before publishing.`,
  }
}

export function calculateConfidence(
  sourceCount: number,
  tier: 'TIER1' | 'TIER2' | 'TIER3',
  hasConflicts: boolean
): number {
  let score = 0.5

  if (tier === 'TIER1') score += 0.35
  else if (tier === 'TIER2') score += 0.2
  else score += 0.05

  if (sourceCount >= 3) score += 0.15
  else if (sourceCount === 2) score += 0.08

  if (hasConflicts) score -= 0.25

  return Math.min(1.0, Math.max(0.1, Math.round(score * 100) / 100))
}

export function deduplicatePrices(prices: NormalizedPrice[]): NormalizedPrice[] {
  if (prices.length === 0) return []

  const grouped = new Map<string, NormalizedPrice[]>()
  for (const p of prices) {
    const key = p.currencyCode
    const existing = grouped.get(key) || []
    existing.push(p)
    grouped.set(key, existing)
  }

  const deduped: NormalizedPrice[] = []

  for (const [_, list] of grouped.entries()) {
    // Sort by tier authority and confidence
    list.sort((a, b) => {
      const tierRank = { TIER1: 3, TIER2: 2, TIER3: 1 }
      if (tierRank[a.tier] !== tierRank[b.tier]) {
        return tierRank[b.tier] - tierRank[a.tier]
      }
      return b.confidence - a.confidence
    })

    const clusters: NormalizedPrice[][] = []

    for (const item of list) {
      let matchedCluster = false
      for (const cluster of clusters) {
        const repr = cluster[0]
        // If within 5% variance, consider it the same price cluster
        const variance = Math.abs(item.amount - repr.amount) / repr.amount
        if (variance <= 0.05) {
          cluster.push(item)
          matchedCluster = true
          break
        }
      }
      if (!matchedCluster) {
        clusters.push([item])
      }
    }

    // Pick top representative of each cluster and boost confidence if multiple sources agreed
    for (const cluster of clusters) {
      const top = cluster[0]
      const aggregatedConfidence = Math.min(
        0.98,
        top.confidence + (cluster.length - 1) * 0.05
      )
      deduped.push({
        ...top,
        confidence: Math.round(aggregatedConfidence * 100) / 100,
      })
    }
  }

  return deduped
}

export function detectConflicts(prices: NormalizedPrice[]): {
  hasConflicts: boolean
  conflicts: PriceConflict[]
} {
  const grouped = new Map<string, number[]>()
  for (const p of prices) {
    const existing = grouped.get(p.currencyCode) || []
    existing.push(p.amount)
    grouped.set(p.currencyCode, existing)
  }

  const conflicts: PriceConflict[] = []

  for (const [currency, amounts] of grouped.entries()) {
    if (amounts.length < 2) continue

    const min = Math.min(...amounts)
    const max = Math.max(...amounts)
    const variance = Math.round(((max - min) / min) * 100)

    // Flag as conflict if difference is more than 15% within same currency
    if (variance > 15) {
      conflicts.push({
        currencyCode: currency,
        amounts,
        variancePercentage: variance,
        resolutionSuggestion: `Wide price spread (${variance}% variance from ${min} to ${max} ${currency}). Consider specifying distinct storage/RAM variants or retailer shipping tiers.`,
      })
    }
  }

  return {
    hasConflicts: conflicts.length > 0,
    conflicts,
  }
}
