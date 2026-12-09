'use client'

import React, { useState, useMemo } from 'react'
import { Droplet, Gauge, Info } from 'lucide-react'

export function PumpDynamicHeadCalculator() {
  const [height, setHeight] = useState<string>('12')
  const [loss, setLoss] = useState<string>('8')

  const calculationResult = useMemo(() => {
    const h = parseFloat(height.trim())
    const l = parseFloat(loss.trim())

    if (!Number.isFinite(h) || !Number.isFinite(l) || h < 0 || l < 0 || h > 10000 || l > 10000) {
      return {
        isValid: false,
        message: 'Enter static lift and friction losses between 0 and 10,000 m.',
      }
    }

    const tdh = h + l
    return {
      isValid: true,
      tdh: tdh.toFixed(1),
      message: `Total dynamic head: ${tdh.toFixed(1)} m`,
    }
  }, [height, loss])

  return (
    <section id="calculator" className="my-8 rounded-2xl border border-blue-200 dark:border-blue-900/50 bg-white dark:bg-slate-900/90 p-6 sm:p-8 shadow-xs">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
          <Droplet className="h-4 w-4" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
          Start with the Required Head
        </h2>
      </div>

      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-6">
        Add vertical static lift and estimated pipe/elbow friction losses to determine the total head to check against the pump's H-Q curve.
      </p>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div>
          <label htmlFor="pump-height" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Static Vertical Lift (m)
          </label>
          <input
            id="pump-height"
            type="number"
            min="0"
            max="10000"
            step="any"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white shadow-2xs focus:border-blue-600 focus:outline-hidden focus:ring-1 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="pump-loss" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Pipe &amp; Fitting Friction Losses (m)
          </label>
          <input
            id="pump-loss"
            type="number"
            min="0"
            max="10000"
            step="any"
            value={loss}
            onChange={(e) => setLoss(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white shadow-2xs focus:border-blue-600 focus:outline-hidden focus:ring-1 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Output Display */}
      <div className={`p-4 rounded-xl border transition-colors mb-4 ${
        calculationResult.isValid
          ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 font-bold'
          : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-medium'
      }`}>
        <output id="calc-result" data-kind="pump" aria-live="polite" className="text-sm sm:text-base flex items-center gap-2">
          {calculationResult.isValid && <Gauge className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />}
          <span>{calculationResult.message}</span>
        </output>
      </div>

      {/* Formula & Policy Note */}
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 italic">
        Total dynamic head = static lift + estimated friction losses. Match this head and the required flow together on the manufacturer curve.
      </p>
      <div className="flex items-start gap-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
        <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
        <span>
          Planning estimate only. Friction loss must be assessed for the actual pipework diameter, elbows, valves, and flow velocity. This does not calculate pressure tank switch cut-in/cut-out points automatically; consult the manufacturer flow-head duty chart before purchasing.
        </span>
      </div>
    </section>
  )
}
