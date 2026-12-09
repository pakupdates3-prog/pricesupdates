'use client'

import React, { useState, useMemo } from 'react'
import { Sun, Zap, Info } from 'lucide-react'

interface SolarArrayCalculatorProps {
  initialPanelWatts?: number
}

export function SolarArrayCalculator({ initialPanelWatts = 550 }: SolarArrayCalculatorProps) {
  const [energy, setEnergy] = useState<string>('12')
  const [sun, setSun] = useState<string>('4.5')
  const [loss, setLoss] = useState<string>('20')
  const [watts, setWatts] = useState<string>(String(initialPanelWatts || 550))

  const calculationResult = useMemo(() => {
    const e = parseFloat(energy.trim())
    const s = parseFloat(sun.trim())
    const l = parseFloat(loss.trim())
    const w = parseFloat(watts.trim())

    if (
      !Number.isFinite(e) ||
      !Number.isFinite(s) ||
      !Number.isFinite(l) ||
      !Number.isFinite(w) ||
      e <= 0 ||
      e > 10000 ||
      s <= 0 ||
      s > 24 ||
      l < 0 ||
      l > 99 ||
      w < 1 ||
      w > 2000
    ) {
      return {
        isValid: false,
        message:
          'Enter energy above 0 and up to 10,000 kWh, sun hours above 0 and up to 24, losses 0–99%, and panel rating 1–2,000 W.',
      }
    }

    const kw = e / (s * (1 - l / 100))
    const panelCount = Math.ceil((kw * 1000) / w)
    const installedCapacity = (panelCount * w) / 1000

    return {
      isValid: true,
      kw: kw.toFixed(2),
      panels: panelCount,
      installed: installedCapacity.toFixed(2),
      message: `Indicative PV array: ${kw.toFixed(2)} kWp · ${panelCount} panels · ${installedCapacity.toFixed(2)} kWp rounded capacity`,
    }
  }, [energy, sun, loss, watts])

  return (
    <section id="calculator" className="my-8 rounded-2xl border border-blue-200 dark:border-blue-900/50 bg-white dark:bg-slate-900/90 p-6 sm:p-8 shadow-xs">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
          <Sun className="h-4 w-4" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
          Solar Array Sizing Calculator
        </h2>
      </div>

      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-6">
        Estimate required PV capacity from daily electricity consumption, peak sun hours, and system wiring/temperature losses.
      </p>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div>
          <label htmlFor="solar-energy" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Daily Energy (kWh)
          </label>
          <input
            id="solar-energy"
            type="number"
            min="0.1"
            max="10000"
            step="any"
            value={energy}
            onChange={(e) => setEnergy(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white shadow-2xs focus:border-blue-600 focus:outline-hidden focus:ring-1 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="solar-sun" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Peak Sun Hours / Day
          </label>
          <input
            id="solar-sun"
            type="number"
            min="0.1"
            max="24"
            step="any"
            value={sun}
            onChange={(e) => setSun(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white shadow-2xs focus:border-blue-600 focus:outline-hidden focus:ring-1 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="solar-loss" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            System Losses (%)
          </label>
          <input
            id="solar-loss"
            type="number"
            min="0"
            max="99"
            step="any"
            value={loss}
            onChange={(e) => setLoss(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white shadow-2xs focus:border-blue-600 focus:outline-hidden focus:ring-1 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="solar-watts" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Panel Rating (W)
          </label>
          <input
            id="solar-watts"
            type="number"
            min="1"
            max="2000"
            step="any"
            value={watts}
            onChange={(e) => setWatts(e.target.value)}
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
        <output id="calc-result" aria-live="polite" className="text-sm sm:text-base flex items-center gap-2">
          {calculationResult.isValid && <Zap className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />}
          <span>{calculationResult.message}</span>
        </output>
      </div>

      {/* Formula & Policy Note */}
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 italic">
        PV kWp = daily kWh ÷ [peak sun hours × (1 − losses ÷ 100)]. Panel count rounds up to a whole panel.
      </p>
      <div className="flex items-start gap-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
        <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
        <span>
          A planning estimate, not a final engineering design. Inverter PV voltage/current limits, roof azimuth/tilt, local shading, and battery backup requirements must be verified separately with an accredited solar installer.
        </span>
      </div>
    </section>
  )
}
