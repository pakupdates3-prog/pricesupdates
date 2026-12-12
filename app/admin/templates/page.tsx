'use client'

import * as React from 'react'
import {
  Palette,
  CheckCircle2,
  Check,
  Eye,
  ExternalLink,
  Sparkles,
  Smartphone,
  Laptop,
  Layers,
  Monitor,
  X,
  Sliders,
  UtensilsCrossed,
  Hotel,
  Sun,
  Battery,
  Droplets,
  Car,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useTheme } from 'next-themes'
import { useToast } from '@/components/ui/use-toast'

interface ThemeItem {
  id: string
  name: string
  subtitle: string
  description: string
  primaryColor: string
  accentColor: string
  mode: 'light' | 'dark'
  fontStyle: string
  badgeText: string
  // SVG Mockup Visual
  mockupSvg: React.ReactNode
}

const THEMES_DATA: ThemeItem[] = [
  {
    id: 'modern-price-guide',
    name: 'Modern Price Guide',
    subtitle: 'Editorial White & Cobalt Blue',
    description: 'Crisp editorial aesthetic with clean white cards, soft blue verified badges, modern typography, and structured comparison grids.',
    primaryColor: '#2563eb',
    accentColor: '#3b82f6',
    mode: 'light',
    fontStyle: 'Inter / Modern Sans',
    badgeText: 'DEFAULT FLAGSHIP',
    mockupSvg: (
      <svg viewBox="0 0 400 240" className="w-full h-full rounded-t-xl" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="240" fill="#f8fafc" />
        {/* Header Bar */}
        <rect x="0" y="0" width="400" height="32" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
        <rect x="16" y="10" width="48" height="12" rx="3" fill="#2563eb" />
        <rect x="72" y="12" width="28" height="8" rx="2" fill="#94a3b8" />
        <rect x="106" y="12" width="28" height="8" rx="2" fill="#94a3b8" />
        <rect x="330" y="9" width="54" height="14" rx="7" fill="#2563eb" opacity="0.1" />
        {/* Hero Card */}
        <rect x="16" y="44" width="368" height="74" rx="10" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
        <rect x="28" y="54" width="38" height="54" rx="6" fill="#eff6ff" stroke="#bfdbfe" />
        <circle cx="47" cy="74" r="10" fill="#2563eb" opacity="0.3" />
        <rect x="76" y="56" width="130" height="12" rx="3" fill="#0f172a" />
        <rect x="76" y="73" width="70" height="10" rx="2" fill="#16a34a" />
        <rect x="76" y="88" width="90" height="7" rx="2" fill="#64748b" />
        {/* Spec Badges Grid */}
        <rect x="236" y="54" width="64" height="26" rx="6" fill="#f1f5f9" />
        <rect x="306" y="54" width="66" height="26" rx="6" fill="#f1f5f9" />
        <rect x="236" y="84" width="64" height="26" rx="6" fill="#f1f5f9" />
        <rect x="306" y="84" width="66" height="26" rx="6" fill="#f1f5f9" />
        {/* Content Section Cards */}
        <rect x="16" y="126" width="240" height="102" rx="10" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
        <rect x="28" y="138" width="90" height="9" rx="2" fill="#0f172a" />
        <line x1="28" y1="154" x2="244" y2="154" stroke="#f1f5f9" strokeWidth="1" />
        <rect x="28" y="162" width="60" height="7" rx="2" fill="#64748b" />
        <rect x="140" y="162" width="80" height="7" rx="2" fill="#0f172a" />
        <rect x="28" y="176" width="60" height="7" rx="2" fill="#64748b" />
        <rect x="140" y="176" width="80" height="7" rx="2" fill="#0f172a" />
        <rect x="28" y="190" width="60" height="7" rx="2" fill="#64748b" />
        <rect x="140" y="190" width="80" height="7" rx="2" fill="#0f172a" />
        {/* Sidebar Card */}
        <rect x="264" y="126" width="120" height="102" rx="10" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1" />
        <rect x="276" y="138" width="70" height="9" rx="2" fill="#1d4ed8" />
        <rect x="276" y="156" width="96" height="20" rx="4" fill="#ffffff" />
        <rect x="276" y="182" width="96" height="20" rx="4" fill="#ffffff" />
        <rect x="276" y="208" width="96" height="12" rx="4" fill="#2563eb" />
      </svg>
    ),
  },
  {
    id: 'tech-price',
    name: 'Tech Price',
    subtitle: 'Cyber Obsidian & Electric Purple',
    description: 'High-contrast dark-mode theme inspired by modern developer terminals, gadget benchmarks, and RGB tech aesthetics.',
    primaryColor: '#7c3aed',
    accentColor: '#a855f7',
    mode: 'dark',
    fontStyle: 'JetBrains Mono / Tech Sans',
    badgeText: 'CYBER TECH',
    mockupSvg: (
      <svg viewBox="0 0 400 240" className="w-full h-full rounded-t-xl" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="240" fill="#090d16" />
        {/* Header Bar */}
        <rect x="0" y="0" width="400" height="32" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
        <rect x="16" y="10" width="48" height="12" rx="3" fill="#7c3aed" />
        <rect x="72" y="12" width="28" height="8" rx="2" fill="#64748b" />
        <rect x="106" y="12" width="28" height="8" rx="2" fill="#64748b" />
        <rect x="330" y="9" width="54" height="14" rx="7" fill="#a855f7" opacity="0.2" />
        {/* Hero Card */}
        <rect x="16" y="44" width="368" height="74" rx="10" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
        <rect x="28" y="54" width="38" height="54" rx="6" fill="#1e1b4b" stroke="#4338ca" />
        <circle cx="47" cy="74" r="10" fill="#7c3aed" opacity="0.6" />
        <rect x="76" y="56" width="130" height="12" rx="3" fill="#f8fafc" />
        <rect x="76" y="73" width="70" height="10" rx="2" fill="#22c55e" />
        <rect x="76" y="88" width="90" height="7" rx="2" fill="#94a3b8" />
        {/* Cyber Badges */}
        <rect x="236" y="54" width="64" height="26" rx="6" fill="#1e293b" stroke="#334155" />
        <rect x="306" y="54" width="66" height="26" rx="6" fill="#1e293b" stroke="#334155" />
        <rect x="236" y="84" width="64" height="26" rx="6" fill="#1e293b" stroke="#334155" />
        <rect x="306" y="84" width="66" height="26" rx="6" fill="#1e293b" stroke="#334155" />
        {/* Specs Table */}
        <rect x="16" y="126" width="240" height="102" rx="10" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
        <rect x="28" y="138" width="90" height="9" rx="2" fill="#a855f7" />
        <line x1="28" y1="154" x2="244" y2="154" stroke="#1e293b" strokeWidth="1" />
        <rect x="28" y="162" width="60" height="7" rx="2" fill="#64748b" />
        <rect x="140" y="162" width="80" height="7" rx="2" fill="#38bdf8" />
        <rect x="28" y="176" width="60" height="7" rx="2" fill="#64748b" />
        <rect x="140" y="176" width="80" height="7" rx="2" fill="#38bdf8" />
        <rect x="28" y="190" width="60" height="7" rx="2" fill="#64748b" />
        <rect x="140" y="190" width="80" height="7" rx="2" fill="#38bdf8" />
        {/* Sidebar */}
        <rect x="264" y="126" width="120" height="102" rx="10" fill="#111827" stroke="#374151" strokeWidth="1" />
        <rect x="276" y="138" width="70" height="9" rx="2" fill="#a855f7" />
        <rect x="276" y="156" width="96" height="20" rx="4" fill="#1f2937" />
        <rect x="276" y="182" width="96" height="20" rx="4" fill="#1f2937" />
        <rect x="276" y="208" width="96" height="12" rx="4" fill="#7c3aed" />
      </svg>
    ),
  },
  {
    id: 'comparison',
    name: 'Comparison',
    subtitle: 'Emerald Green & Data Matrix',
    description: 'Focused on dense tabular data, side-by-side pricing matrices, and prominent green value & bargain highlight pills.',
    primaryColor: '#059669',
    accentColor: '#10b981',
    mode: 'light',
    fontStyle: 'System Sans / Tabular Numbers',
    badgeText: 'PRICE ANALYTICS',
    mockupSvg: (
      <svg viewBox="0 0 400 240" className="w-full h-full rounded-t-xl" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="240" fill="#f0fdf4" />
        {/* Header */}
        <rect x="0" y="0" width="400" height="32" fill="#ffffff" stroke="#bbf7d0" strokeWidth="1" />
        <rect x="16" y="10" width="48" height="12" rx="3" fill="#059669" />
        <rect x="72" y="12" width="28" height="8" rx="2" fill="#65a30d" />
        <rect x="106" y="12" width="28" height="8" rx="2" fill="#65a30d" />
        <rect x="330" y="9" width="54" height="14" rx="7" fill="#10b981" opacity="0.15" />
        {/* Side by Side Dual Hero Cards */}
        <rect x="16" y="44" width="180" height="74" rx="8" fill="#ffffff" stroke="#86efac" />
        <rect x="26" y="54" width="70" height="10" rx="2" fill="#065f46" />
        <rect x="26" y="70" width="50" height="12" rx="3" fill="#059669" />
        <rect x="26" y="88" width="110" height="6" rx="2" fill="#64748b" />
        <rect x="204" y="44" width="180" height="74" rx="8" fill="#ffffff" stroke="#86efac" />
        <rect x="214" y="54" width="70" height="10" rx="2" fill="#065f46" />
        <rect x="214" y="70" width="50" height="12" rx="3" fill="#059669" />
        <rect x="214" y="88" width="110" height="6" rx="2" fill="#64748b" />
        {/* Comparison Matrix Table */}
        <rect x="16" y="126" width="368" height="102" rx="8" fill="#ffffff" stroke="#bbf7d0" strokeWidth="1" />
        <rect x="16" y="126" width="368" height="24" fill="#dcfce7" />
        <rect x="26" y="134" width="70" height="8" rx="2" fill="#065f46" />
        <rect x="160" y="134" width="50" height="8" rx="2" fill="#065f46" />
        <rect x="280" y="134" width="50" height="8" rx="2" fill="#065f46" />
        {/* Rows */}
        <line x1="16" y1="166" x2="384" y2="166" stroke="#f0fdf4" strokeWidth="1" />
        <rect x="26" y="156" width="80" height="6" rx="2" fill="#64748b" />
        <rect x="160" y="156" width="60" height="6" rx="2" fill="#059669" />
        <rect x="280" y="156" width="60" height="6" rx="2" fill="#0f172a" />
        <line x1="16" y1="186" x2="384" y2="186" stroke="#f0fdf4" strokeWidth="1" />
        <rect x="26" y="174" width="80" height="6" rx="2" fill="#64748b" />
        <rect x="160" y="174" width="60" height="6" rx="2" fill="#0f172a" />
        <rect x="280" y="174" width="60" height="6" rx="2" fill="#059669" />
        <rect x="26" y="196" width="80" height="6" rx="2" fill="#64748b" />
        <rect x="160" y="196" width="60" height="6" rx="2" fill="#059669" />
        <rect x="280" y="196" width="60" height="6" rx="2" fill="#059669" />
      </svg>
    ),
  },
  {
    id: 'magazine',
    name: 'Magazine',
    subtitle: 'Warm Cream & Editorial Crimson',
    description: 'Editorial journalism look with bold crimson red highlights, serif headlines, warm cream backgrounds, and story-driven layout.',
    primaryColor: '#dc2626',
    accentColor: '#ef4444',
    mode: 'light',
    fontStyle: 'Georgia / Editorial Serif',
    badgeText: 'JOURNALISM & REVIEWS',
    mockupSvg: (
      <svg viewBox="0 0 400 240" className="w-full h-full rounded-t-xl" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="240" fill="#fdfbf7" />
        {/* Header */}
        <rect x="0" y="0" width="400" height="36" fill="#ffffff" stroke="#f1ede4" strokeWidth="1" />
        <rect x="16" y="12" width="64" height="12" rx="2" fill="#dc2626" />
        <rect x="90" y="14" width="30" height="8" rx="2" fill="#78716c" />
        <rect x="130" y="14" width="30" height="8" rx="2" fill="#78716c" />
        <rect x="330" y="11" width="54" height="14" rx="2" fill="#dc2626" opacity="0.1" />
        {/* Magazine Lead Story Hero */}
        <rect x="16" y="48" width="368" height="80" rx="4" fill="#ffffff" stroke="#f1ede4" strokeWidth="1" />
        <rect x="28" y="58" width="60" height="60" rx="3" fill="#fee2e2" />
        <circle cx="58" cy="88" r="14" fill="#dc2626" opacity="0.3" />
        <rect x="100" y="58" width="48" height="6" rx="1" fill="#dc2626" />
        <rect x="100" y="68" width="160" height="14" rx="2" fill="#1c1917" />
        <rect x="100" y="88" width="220" height="7" rx="2" fill="#78716c" />
        <rect x="100" y="100" width="140" height="7" rx="2" fill="#78716c" />
        {/* 3 Story Cards Grid */}
        <rect x="16" y="136" width="116" height="92" rx="4" fill="#ffffff" stroke="#f1ede4" />
        <rect x="24" y="144" width="100" height="40" rx="2" fill="#f5f5f4" />
        <rect x="24" y="190" width="80" height="8" rx="2" fill="#1c1917" />
        <rect x="24" y="202" width="50" height="6" rx="2" fill="#dc2626" />

        <rect x="142" y="136" width="116" height="92" rx="4" fill="#ffffff" stroke="#f1ede4" />
        <rect x="150" y="144" width="100" height="40" rx="2" fill="#f5f5f4" />
        <rect x="150" y="190" width="80" height="8" rx="2" fill="#1c1917" />
        <rect x="150" y="202" width="50" height="6" rx="2" fill="#dc2626" />

        <rect x="268" y="136" width="116" height="92" rx="4" fill="#ffffff" stroke="#f1ede4" />
        <rect x="276" y="144" width="100" height="40" rx="2" fill="#f5f5f4" />
        <rect x="276" y="190" width="80" height="8" rx="2" fill="#1c1917" />
        <rect x="276" y="202" width="50" height="6" rx="2" fill="#dc2626" />
      </svg>
    ),
  },
  {
    id: 'minimal',
    name: 'Minimal',
    subtitle: 'Monochrome Slate & Clean Lines',
    description: 'Subtle monochromatic look with ultra-clean borders, high white-space ratio, distraction-free reading, and elegant muted tones.',
    primaryColor: '#18181b',
    accentColor: '#27272a',
    mode: 'light',
    fontStyle: 'Geist / Ultra-Minimal Sans',
    badgeText: 'MINIMALIST CLEAN',
    mockupSvg: (
      <svg viewBox="0 0 400 240" className="w-full h-full rounded-t-xl" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="240" fill="#ffffff" />
        {/* Header */}
        <rect x="0" y="0" width="400" height="32" fill="#ffffff" stroke="#e4e4e7" strokeWidth="1" />
        <rect x="16" y="11" width="40" height="10" fill="#18181b" />
        <rect x="68" y="13" width="24" height="6" fill="#a1a1aa" />
        <rect x="98" y="13" width="24" height="6" fill="#a1a1aa" />
        <rect x="340" y="10" width="44" height="12" fill="#f4f4f5" stroke="#e4e4e7" />
        {/* Clean Line Hero */}
        <rect x="16" y="44" width="368" height="64" fill="#ffffff" stroke="#e4e4e7" strokeWidth="1" />
        <rect x="28" y="56" width="140" height="12" fill="#18181b" />
        <rect x="28" y="74" width="80" height="8" fill="#71717a" />
        <rect x="280" y="56" width="90" height="16" fill="#18181b" />
        {/* Minimalist 2-Column Split */}
        <rect x="16" y="118" width="180" height="110" fill="#ffffff" stroke="#e4e4e7" strokeWidth="1" />
        <rect x="28" y="130" width="70" height="8" fill="#18181b" />
        <line x1="28" y1="148" x2="184" y2="148" stroke="#f4f4f5" />
        <rect x="28" y="156" width="140" height="6" fill="#a1a1aa" />
        <rect x="28" y="168" width="120" height="6" fill="#a1a1aa" />
        <rect x="28" y="180" width="130" height="6" fill="#a1a1aa" />
        <rect x="28" y="196" width="70" height="14" fill="#18181b" />

        <rect x="204" y="118" width="180" height="110" fill="#ffffff" stroke="#e4e4e7" strokeWidth="1" />
        <rect x="216" y="130" width="70" height="8" fill="#18181b" />
        <line x1="216" y1="148" x2="372" y2="148" stroke="#f4f4f5" />
        <rect x="216" y="156" width="140" height="6" fill="#a1a1aa" />
        <rect x="216" y="168" width="120" height="6" fill="#a1a1aa" />
        <rect x="216" y="180" width="130" height="6" fill="#a1a1aa" />
        <rect x="216" y="196" width="70" height="14" fill="#18181b" />
      </svg>
    ),
  },
  {
    id: 'premium-dark',
    name: 'Premium Dark',
    subtitle: 'Obsidian Black & Luxury Gold',
    description: 'Luxury obsidian black finish with warm metallic gold accents, tailored for flagship device releases, luxury cars, and high-end reviews.',
    primaryColor: '#f59e0b',
    accentColor: '#fbbf24',
    mode: 'dark',
    fontStyle: 'Cinzel / Luxury Sans',
    badgeText: 'LUXURY FLAGSHIP',
    mockupSvg: (
      <svg viewBox="0 0 400 240" className="w-full h-full rounded-t-xl" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="240" fill="#0b0c10" />
        {/* Header */}
        <rect x="0" y="0" width="400" height="32" fill="#12131a" stroke="#2a2318" strokeWidth="1" />
        <rect x="16" y="10" width="54" height="12" rx="3" fill="#f59e0b" />
        <rect x="78" y="12" width="28" height="8" rx="2" fill="#78716c" />
        <rect x="112" y="12" width="28" height="8" rx="2" fill="#78716c" />
        <rect x="330" y="9" width="54" height="14" rx="7" fill="#f59e0b" opacity="0.2" />
        {/* Luxury Gold Hero Card */}
        <rect x="16" y="44" width="368" height="74" rx="10" fill="#14151f" stroke="#453112" strokeWidth="1.5" />
        <rect x="28" y="54" width="38" height="54" rx="6" fill="#201a14" stroke="#d97706" />
        <circle cx="47" cy="74" r="10" fill="#f59e0b" opacity="0.5" />
        <rect x="76" y="56" width="130" height="12" rx="3" fill="#fef3c7" />
        <rect x="76" y="73" width="70" height="10" rx="2" fill="#f59e0b" />
        <rect x="76" y="88" width="90" height="7" rx="2" fill="#a8a29e" />
        {/* Gold Badges */}
        <rect x="236" y="54" width="64" height="26" rx="6" fill="#1e1a14" stroke="#78350f" />
        <rect x="306" y="54" width="66" height="26" rx="6" fill="#1e1a14" stroke="#78350f" />
        <rect x="236" y="84" width="64" height="26" rx="6" fill="#1e1a14" stroke="#78350f" />
        <rect x="306" y="84" width="66" height="26" rx="6" fill="#1e1a14" stroke="#78350f" />
        {/* Spec Table */}
        <rect x="16" y="126" width="240" height="102" rx="10" fill="#14151f" stroke="#332410" strokeWidth="1" />
        <rect x="28" y="138" width="90" height="9" rx="2" fill="#fbbf24" />
        <line x1="28" y1="154" x2="244" y2="154" stroke="#251f18" strokeWidth="1" />
        <rect x="28" y="162" width="60" height="7" rx="2" fill="#78716c" />
        <rect x="140" y="162" width="80" height="7" rx="2" fill="#fef3c7" />
        <rect x="28" y="176" width="60" height="7" rx="2" fill="#78716c" />
        <rect x="140" y="176" width="80" height="7" rx="2" fill="#fef3c7" />
        <rect x="28" y="190" width="60" height="7" rx="2" fill="#78716c" />
        <rect x="140" y="190" width="80" height="7" rx="2" fill="#fef3c7" />
        {/* Sidebar */}
        <rect x="264" y="126" width="120" height="102" rx="10" fill="#191612" stroke="#543c16" strokeWidth="1" />
        <rect x="276" y="138" width="70" height="9" rx="2" fill="#f59e0b" />
        <rect x="276" y="156" width="96" height="20" rx="4" fill="#292218" />
        <rect x="276" y="182" width="96" height="20" rx="4" fill="#292218" />
        <rect x="276" y="208" width="96" height="12" rx="4" fill="#f59e0b" />
      </svg>
    ),
  },
]

// 11 Category Presentation Templates
const CATEGORY_TEMPLATES = [
  { name: 'Mobile Phones', icon: '📱', templateFile: '01-mobile-phones.html', desc: 'Editorial studio layout, contain-fit image, PTA customs duty breakdown, worldwide rates, Pros & Cons' },
  { name: 'Laptops & MacBooks', icon: '💻', templateFile: '02-laptops-macbooks.html', desc: 'Editorial layout, contain-fit image, CPU/GPU/RAM/SSD/display specs, no PTA, Pros & Cons' },
  { name: 'Cars & Automobiles', icon: '🚗', templateFile: '03-cars-automobiles-pakwheels.html', desc: 'Panoramic cover layout, ex-factory rates, on-road cost breakdown, centered H3 Pros & Cons' },
  { name: 'Bikes & Motorcycles', icon: '🏍', templateFile: '04-bikes-motorcycles.html', desc: 'Motorcycle panoramic cover, fuel economy, cash price, on-road rate, centered H3 Pros & Cons' },
  { name: 'Celebrity Net Worth', icon: '🌟', templateFile: '05-celebrity-net-worth.html', desc: 'Financial valuation dossier, personal net worth range, assets & liabilities, strictly no photo' },
  { name: 'Islamic & Baby Names', icon: '👶', templateFile: '06-baby-islamic-names.html', desc: 'Keepsake typography, Arabic script RTL Unicode, origin, pronunciation, field notes' },
  { name: 'Hotels & Stays', icon: '🏨', templateFile: '07-hotels-stays.html', desc: 'Panoramic hotel cover, room tariffs table without status column, property facilities, Pros & Cons' },
  { name: 'Restaurants & Dining', icon: '🍽️', templateFile: '08-restaurants-dining.html', desc: 'Single restaurant branch & currency, categorized menu tables, visiting & dining details' },
  { name: 'Batteries & UPS', icon: '🔋', templateFile: '09-batteries-ups-solar-tubular.html', desc: 'Full-width contain-fit product image, tubular capacity, runtime hours, worldwide rates, Pros & Cons' },
  { name: 'Solar Panels & Inverters', icon: '☀️', templateFile: '10-solar-panels-inverters.html', desc: 'Panoramic layout, interactive solar array sizing calculator, panel vs inverter specs' },
  { name: 'Water Pumps & Motors', icon: '💧', templateFile: '11-water-pumps.html', desc: 'Panoramic layout, interactive total dynamic head (TDH) calculator, operating flow/head' },
]

export default function AdminTemplatesPage() {
  const { theme, setTheme } = useTheme()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = React.useState<'themes' | 'categories'>('themes')

  // Live Preview Modal State
  const [previewTheme, setPreviewTheme] = React.useState<ThemeItem | null>(null)
  const [previewDevice, setPreviewDevice] = React.useState<'desktop' | 'mobile'>('desktop')
  const [activating, setActivating] = React.useState(false)

  const handleActivate = async (themeId: string, name: string) => {
    try {
      setActivating(true)
      // 1. Update client next-themes state immediately
      setTheme(themeId)

      // 2. Persist in database
      const res = await fetch('/api/themes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: themeId }),
      })

      if (!res.ok) {
        console.warn('DB theme update notice')
      }

      toast({
        title: 'Theme Template Activated! 🚀',
        description: `"${name}" is now the active theme for your entire website.`,
        variant: 'success',
      })

      if (previewTheme) {
        setPreviewTheme(null)
      }
    } catch (err: any) {
      toast({
        title: 'Theme Activated Locally',
        description: `"${name}" activated in browser.`,
        variant: 'default',
      })
    } finally {
      setActivating(false)
    }
  }

  return (
    <div className="space-y-8 p-6 sm:p-8 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
            <Palette className="h-7 w-7 text-primary" />
            <span>Website Design &amp; Layout Templates</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Preview the exact visual layout and styling before activating. Switch between 6 global editorial themes or review 11 category layouts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="text-xs">
            <a href="/templates-demo.html" target="_blank" rel="noreferrer">
              <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
              Open Category Showcase Demo
            </a>
          </Button>
          <Button asChild size="sm" className="bg-primary text-xs font-semibold">
            <a href="/" target="_blank" rel="noreferrer">
              View Public Website →
            </a>
          </Button>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-border/80 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('themes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'themes'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-card hover:bg-muted text-muted-foreground hover:text-foreground border border-border'
          }`}
        >
          6 Global Website Editorial Themes
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'categories'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-card hover:bg-muted text-muted-foreground hover:text-foreground border border-border'
          }`}
        >
          11 Category Presentation Layouts
        </button>
      </div>

      {/* TAB 1: 6 GLOBAL WEBSITE THEMES */}
      {activeTab === 'themes' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {THEMES_DATA.map((tmpl) => {
              const isActive = theme === tmpl.id

              return (
                <Card
                  key={tmpl.id}
                  className={`flex flex-col justify-between overflow-hidden border transition-all duration-300 ${
                    isActive
                      ? 'border-primary ring-2 ring-primary/30 shadow-xl'
                      : 'border-border/80 hover:border-primary/50 hover:shadow-lg'
                  }`}
                >
                  {/* Visual Mockup Layout Screenshot */}
                  <div className="relative aspect-[16/10] bg-muted/30 border-b border-border/80 overflow-hidden group">
                    {tmpl.mockupSvg}
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-black/75 backdrop-blur-sm text-white text-[10px] font-bold border-none">
                        {tmpl.badgeText}
                      </Badge>
                    </div>
                    {isActive && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 bg-emerald-600 text-white font-bold px-2.5 py-0.5 rounded-full text-[11px] shadow-sm">
                        <Check className="h-3 w-3 stroke-[3]" />
                        <span>ACTIVE</span>
                      </div>
                    )}
                  </div>

                  {/* Card Content */}
                  <CardHeader className="p-5 pb-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-bold text-foreground">
                        {tmpl.name}
                      </CardTitle>
                      <div
                        className="h-3.5 w-3.5 rounded-full ring-2 ring-border"
                        style={{ backgroundColor: tmpl.primaryColor }}
                        title={`Theme Accent: ${tmpl.primaryColor}`}
                      />
                    </div>
                    <span className="text-xs font-semibold text-primary block">
                      {tmpl.subtitle}
                    </span>
                    <CardDescription className="text-xs leading-relaxed text-muted-foreground pt-1">
                      {tmpl.description}
                    </CardDescription>

                    <div className="pt-2 flex items-center gap-2 text-[11px] text-muted-foreground font-mono">
                      <span>Typography: {tmpl.fontStyle}</span>
                    </div>
                  </CardHeader>

                  {/* Two Action Buttons: Preview & Activate */}
                  <CardFooter className="p-5 pt-0 grid grid-cols-2 gap-2">
                    {/* Button 1: Live Preview */}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPreviewTheme(tmpl)}
                      className="w-full text-xs font-semibold border-border hover:bg-muted hover:border-primary/40 flex items-center justify-center gap-1.5"
                    >
                      <Eye className="h-3.5 w-3.5 text-primary" />
                      <span>Preview</span>
                    </Button>

                    {/* Button 2: Activate */}
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleActivate(tmpl.id, tmpl.name)}
                      disabled={isActive || activating}
                      className={`w-full text-xs font-bold transition-all ${
                        isActive
                          ? 'bg-emerald-600 hover:bg-emerald-600 text-white cursor-default'
                          : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                      }`}
                    >
                      {isActive ? (
                        <>
                          <Check className="h-3.5 w-3.5 mr-1" />
                          Active
                        </>
                      ) : (
                        '⚡ Activate'
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB 2: 11 CATEGORY PRESENTATION TEMPLATES */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl border border-blue-500/20 bg-blue-500/5 text-xs text-muted-foreground flex items-center justify-between gap-4">
            <div>
              <strong className="text-foreground font-semibold">11 Category Specific Layouts:</strong> Each product category renders its tailored presentation layout (e.g. Cocoa card for Mobiles &amp; Laptops, dynamic calculators for Solar &amp; Pumps, room tariffs for Hotels).
            </div>
            <Button asChild size="sm" variant="outline" className="text-xs shrink-0">
              <a href="/templates-demo.html" target="_blank" rel="noreferrer">
                View Full Showcase Demo →
              </a>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATEGORY_TEMPLATES.map((cat, idx) => (
              <Card key={cat.templateFile} className="flex flex-col justify-between border-border/80 hover:shadow-md transition">
                <CardHeader className="p-5 pb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl p-2 rounded-xl bg-muted/60">{cat.icon}</span>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      Template 0{idx + 1}
                    </Badge>
                  </div>
                  <CardTitle className="text-base font-bold pt-2">{cat.name}</CardTitle>
                  <CardDescription className="text-xs">{cat.desc}</CardDescription>
                </CardHeader>
                <CardFooter className="p-5 pt-0">
                  <Button asChild variant="outline" size="sm" className="w-full text-xs font-semibold">
                    <a href={`/templates-demo.html#tab-${idx}`} target="_blank" rel="noreferrer">
                      <Eye className="h-3.5 w-3.5 mr-1.5 text-primary" />
                      Preview {cat.name} Layout
                    </a>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* INTERACTIVE FULL-SCREEN LIVE PREVIEW MODAL */}
      {previewTheme && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setPreviewTheme(null)}
        >
          <div
            className="w-full max-w-5xl h-[88vh] bg-card border border-border rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:px-6 border-b border-border bg-muted/30 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center space-x-3">
                <div
                  className="h-4 w-4 rounded-full ring-2 ring-border shrink-0"
                  style={{ backgroundColor: previewTheme.primaryColor }}
                />
                <div>
                  <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                    <span>Previewing: {previewTheme.name}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {previewTheme.mode.toUpperCase()}
                    </Badge>
                  </h3>
                  <p className="text-xs text-muted-foreground hidden sm:block">
                    {previewTheme.subtitle} • Typography: {previewTheme.fontStyle}
                  </p>
                </div>
              </div>

              {/* Controls: Device switch, Activate, Close */}
              <div className="flex items-center space-x-2">
                <div className="hidden sm:flex items-center rounded-lg border border-border bg-background p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('desktop')}
                    className={`px-2.5 py-1 rounded-md font-medium transition ${
                      previewDevice === 'desktop' ? 'bg-primary text-primary-foreground font-bold' : 'text-muted-foreground'
                    }`}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('mobile')}
                    className={`px-2.5 py-1 rounded-md font-medium transition ${
                      previewDevice === 'mobile' ? 'bg-primary text-primary-foreground font-bold' : 'text-muted-foreground'
                    }`}
                  >
                    Mobile 375px
                  </button>
                </div>

                <Button
                  size="sm"
                  onClick={() => handleActivate(previewTheme.id, previewTheme.name)}
                  disabled={theme === previewTheme.id || activating}
                  className={`text-xs font-bold ${
                    theme === previewTheme.id ? 'bg-emerald-600 text-white' : 'bg-primary text-primary-foreground'
                  }`}
                >
                  {theme === previewTheme.id ? '✓ Currently Active' : '⚡ Activate This Template'}
                </Button>

                <button
                  type="button"
                  onClick={() => setPreviewTheme(null)}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                  title="Close Preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Realistic Template Layout Simulator */}
            <div className="flex-1 overflow-y-auto bg-muted/40 p-4 sm:p-8 flex justify-center">
              <div
                className={`transition-all duration-300 rounded-2xl shadow-xl border overflow-hidden ${
                  previewDevice === 'mobile' ? 'w-[375px] max-w-full' : 'w-full'
                } ${
                  previewTheme.mode === 'dark' ? 'bg-slate-950 text-slate-100 border-slate-800' : 'bg-white text-slate-900 border-slate-200'
                }`}
              >
                {/* Simulated Header */}
                <div className={`p-4 border-b flex items-center justify-between ${
                  previewTheme.mode === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'
                }`}>
                  <div className="flex items-center space-x-2 font-bold text-sm">
                    <span className="p-1.5 rounded-lg text-white font-extrabold text-xs" style={{ backgroundColor: previewTheme.primaryColor }}>
                      PIQ
                    </span>
                    <span>Pricesupdates Editorial</span>
                  </div>
                  <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                    <span className="hidden sm:inline">Mobile Phones</span>
                    <span className="hidden sm:inline">Laptops</span>
                    <span className="px-2 py-1 rounded text-white text-[11px] font-semibold" style={{ backgroundColor: previewTheme.primaryColor }}>
                      Verified Index
                    </span>
                  </div>
                </div>

                {/* Simulated Article Body */}
                <div className="p-5 sm:p-8 space-y-6">
                  {/* Breadcrumb */}
                  <div className="text-[11px] opacity-60 flex items-center space-x-1">
                    <span>Home</span>
                    <span>/</span>
                    <span>Mobiles</span>
                    <span>/</span>
                    <span className="opacity-100 font-semibold">Samsung Galaxy S24 Ultra</span>
                  </div>

                  {/* Title & Price Banner */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded text-white inline-block" style={{ backgroundColor: previewTheme.primaryColor }}>
                      Flagship Benchmark
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                      Samsung Galaxy S24 Ultra Price &amp; Specifications
                    </h1>
                    <p className="text-xs opacity-75">
                      Verified retail pricing in Pakistan, 22-country matrix benchmarks, Titanium build, and Snapdragon 8 Gen 3 details.
                    </p>
                  </div>

                  {/* Approved Modern Blue Spec Tiles Grid */}
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-900/90 to-slate-900 text-white border border-blue-700/40 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-300 uppercase tracking-wider">
                        ★ Official Key Highlights
                      </span>
                      <span className="text-xs font-bold font-mono text-emerald-400">
                        PKR 399,999 (PTA Approved)
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                      <div className="p-2.5 rounded-lg bg-white/10 backdrop-blur-xs">
                        <span className="text-[10px] opacity-70 block">🖥️ Display</span>
                        <strong className="text-xs">6.8&quot; Dynamic AMOLED 120Hz</strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white/10 backdrop-blur-xs">
                        <span className="text-[10px] opacity-70 block">🔲 Processor</span>
                        <strong className="text-xs">Snapdragon 8 Gen 3</strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white/10 backdrop-blur-xs">
                        <span className="text-[10px] opacity-70 block">💾 RAM</span>
                        <strong className="text-xs">12GB LPDDR5X</strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white/10 backdrop-blur-xs">
                        <span className="text-[10px] opacity-70 block">🔋 Battery</span>
                        <strong className="text-xs">5000 mAh, 45W Wired</strong>
                      </div>
                    </div>
                  </div>

                  {/* Spec Table */}
                  <div className="rounded-xl border overflow-hidden text-xs">
                    <div className="p-3 font-bold border-b" style={{ backgroundColor: `${previewTheme.primaryColor}15` }}>
                      Hardware &amp; Performance Specifications
                    </div>
                    <div className="divide-y divide-border">
                      <div className="p-2.5 flex justify-between">
                        <span className="opacity-70">Rear Quad Camera</span>
                        <span className="font-semibold">200 MP + 50 MP (5x) + 10 MP + 12 MP</span>
                      </div>
                      <div className="p-2.5 flex justify-between">
                        <span className="opacity-70">Internal Storage</span>
                        <span className="font-semibold">256GB / 512GB / 1TB UFS 4.0</span>
                      </div>
                      <div className="p-2.5 flex justify-between">
                        <span className="opacity-70">Frame &amp; Protection</span>
                        <span className="font-semibold">Titanium Frame, Gorilla Armor Glass</span>
                      </div>
                      <div className="p-2.5 flex justify-between">
                        <span className="opacity-70">Operating System</span>
                        <span className="font-semibold">Android 14, One UI 6.1 (7 Years Updates)</span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Activate Callout */}
                  <div className="p-4 rounded-xl text-center space-y-2 border" style={{ borderColor: `${previewTheme.primaryColor}40`, backgroundColor: `${previewTheme.primaryColor}10` }}>
                    <p className="text-xs font-semibold">
                      Like this layout and styling?
                    </p>
                    <Button
                      size="sm"
                      onClick={() => handleActivate(previewTheme.id, previewTheme.name)}
                      className="text-xs font-bold text-white shadow-md"
                      style={{ backgroundColor: previewTheme.primaryColor }}
                    >
                      Apply &amp; Activate &quot;{previewTheme.name}&quot;
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
