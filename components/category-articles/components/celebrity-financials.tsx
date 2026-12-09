import React from 'react'
import { DollarSign, Landmark, TrendingUp, Briefcase, Award } from 'lucide-react'

interface CelebrityFinancialsProps {
  name: string
  estimatedNetWorthRange?: string
  currency?: string
  asOfDate?: string
  assets?: string
  liabilities?: string
  netAssets?: string
  annualEarnings?: string
  careerEarnings?: string
  businessInterests?: string
  luxuryAssets?: string
  profileDetails?: Array<{ label: string; value: string }>
}

export function CelebrityFinancials({
  name,
  estimatedNetWorthRange,
  currency = 'USD',
  asOfDate,
  assets,
  liabilities,
  netAssets,
  annualEarnings,
  careerEarnings,
  businessInterests,
  luxuryAssets,
  profileDetails = [],
}: CelebrityFinancialsProps) {
  // Only display cards that have real verified data
  const hasAssets = Boolean(assets && assets.trim() !== '')
  const hasLiabilities = Boolean(liabilities && liabilities.trim() !== '')
  const hasNetAssets = Boolean(netAssets && netAssets.trim() !== '')
  const hasAnnualEarnings = Boolean(annualEarnings && annualEarnings.trim() !== '')

  return (
    <div className="space-y-6">
      {/* Financial Valuation Dossier Section */}
      <section id="worldwide" className="article-section">
        <div className="flex items-center gap-2 mb-2">
          <Landmark className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
            Personal Wealth &amp; Asset Valuation
          </h2>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-6">
          Documented net worth estimate, verifiable corporate stakes, luxury real estate, and audited career contracts for {name} ({asOfDate || 'Current'}).
        </p>

        {/* Wealth Summary Cards Grid - Hide unavailable cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {estimatedNetWorthRange && (
            <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20">
              <span className="block text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 mb-1">
                Estimated Net Worth
              </span>
              <strong className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400">
                {estimatedNetWorthRange}
              </strong>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Benchmark valuation ({currency})
              </span>
            </div>
          )}

          {hasAssets && (
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                Documented Holdings
              </span>
              <strong className="text-xl font-bold text-slate-900 dark:text-white">
                {assets}
              </strong>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Verified liquid &amp; fixed assets
              </span>
            </div>
          )}

          {hasLiabilities && (
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                Known Liabilities
              </span>
              <strong className="text-xl font-bold text-slate-900 dark:text-white">
                {liabilities}
              </strong>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Mortgages &amp; recorded debt
              </span>
            </div>
          )}

          {hasAnnualEarnings && (
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                Annual Earnings
              </span>
              <strong className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {annualEarnings}
              </strong>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Base compensation &amp; royalties
              </span>
            </div>
          )}
        </div>

        {/* Detailed Financial & Career Breakdown Table */}
        <div className="table-scroll">
          <table className="spec-table">
            <tbody>
              {estimatedNetWorthRange && (
                <tr>
                  <th scope="row">Net Worth Estimate</th>
                  <td><strong>{estimatedNetWorthRange}</strong></td>
                </tr>
              )}
              {annualEarnings && (
                <tr>
                  <th scope="row">Annual Income / Salary</th>
                  <td>{annualEarnings}</td>
                </tr>
              )}
              {careerEarnings && (
                <tr>
                  <th scope="row">Lifetime Gross Earnings</th>
                  <td>{careerEarnings}</td>
                </tr>
              )}
              {businessInterests && (
                <tr>
                  <th scope="row">Business Equity &amp; Stakes</th>
                  <td>{businessInterests}</td>
                </tr>
              )}
              {luxuryAssets && (
                <tr>
                  <th scope="row">Real Estate &amp; Luxury Assets</th>
                  <td>{luxuryAssets}</td>
                </tr>
              )}
              <tr>
                <th scope="row">Valuation Basis</th>
                <td>Public company filings, box office audit, registry deeds &amp; wealth benchmarks</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Biography & Professional Intelligence Table */}
      {profileDetails.length > 0 && (
        <section id="specifications" className="article-section">
          <div className="flex items-center gap-2 mb-2">
            <Award className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
              Profile &amp; Career Intelligence
            </h2>
          </div>

          <div className="table-scroll">
            <table className="spec-table">
              <tbody>
                {profileDetails.map((row, idx) => (
                  <tr key={idx}>
                    <th scope="row">{row.label}</th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
