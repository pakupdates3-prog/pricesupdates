import React from 'react'
import { ShieldCheck, Info } from 'lucide-react'

interface PtaRow {
  option: string
  handsetPrice: string
  ptaTax: string
  total: string
  statusBasis: string
}

interface PtaBreakdownSectionProps {
  heading?: string
  rows?: PtaRow[]
}

export function PtaBreakdownSection({
  heading = 'PTA Tax & Official Customs Approval Breakdown',
  rows = [],
}: PtaBreakdownSectionProps) {
  if (!rows || rows.length === 0) return null

  return (
    <section id="pta-approval" className="article-section">
      <div className="flex items-center gap-2 mb-2">
        <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
          {heading}
        </h2>
      </div>

      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-4">
        Official Pakistan Telecommunication Authority (PTA) mobile import duty rates for Passport and CNIC registration. Seller prices that already include PTA duty are not taxed a second time.
      </p>

      <div className="table-scroll">
        <table className="prices-table">
          <thead>
            <tr>
              <th scope="col">Registration Option</th>
              <th scope="col">Handset Price</th>
              <th scope="col">PTA Tax Rate</th>
              <th scope="col">Total Landed Cost</th>
              <th scope="col">Status &amp; Basis</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx}>
                <td>
                  <strong>{r.option}</strong>
                </td>
                <td>{r.handsetPrice}</td>
                <td className="text-amber-700 dark:text-amber-300 font-semibold">{r.ptaTax}</td>
                <td>
                  <strong className="text-blue-600 dark:text-blue-400">{r.total}</strong>
                </td>
                <td className="text-xs text-slate-500 dark:text-slate-400">{r.statusBasis}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-start gap-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          Verify device IMEI registration online via PTA DIRBS portal (*#06#) before completing local transactions. Authorized official pin-packed units include 1-year brand warranty with customs duties fully cleared.
        </span>
      </div>
    </section>
  )
}
