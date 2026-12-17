/**
 * Reads a phone-specs CSV (any common column names) into the plain keys the page builder understands.
 * Only values that are really in the file are used; empty cells stay absent.
 */

/** RFC-4180 style CSV parser (quotes, commas and line breaks inside quotes). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let q = false
  const src = text.replace(/^﻿/, '')
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (q) {
      if (c === '"') {
        if (src[i + 1] === '"') { cell += '"'; i++ } else q = false
      } else cell += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++
      row.push(cell); cell = ''
      if (row.some((x) => x.trim() !== '')) rows.push(row)
      row = []
    } else cell += c
  }
  row.push(cell)
  if (row.some((x) => x.trim() !== '')) rows.push(row)
  return rows
}

const norm = (h: string) => h.toLowerCase().replace(/[^a-z0-9]+/g, '')

/** header (normalised) -> key used by the importer */
const ALIASES: Record<string, string> = {
  modelname: '__model', model: '__model', name: '__model', phone: '__model', phonename: '__model', device: '__model', devicename: '__model', title: '__model', mobilename: '__model',
  brand: '__brand', company: '__brand', companyname: '__brand', manufacturer: '__brand', maker: '__brand',
  imageurl: '__image', image: '__image', picture: '__image', photo: '__image',
  displaytype: 'Display Type', screentype: 'Display Type', paneltype: 'Display Type',
  displaysize: 'Display Size', screensize: 'Display Size', screensizeinches: 'Display Size', size: 'Display Size', display: 'Display Size',
  resolution: 'Resolution', displayresolution: 'Resolution', screenresolution: 'Resolution',
  refreshrate: 'Refresh Rate', refreshratehz: 'Refresh Rate',
  protection: 'Protection', displayprotection: 'Protection',
  maincamera: 'Main Camera', backcamera: 'Main Camera', rearcamera: 'Main Camera', camera: 'Main Camera', primarycamera: 'Main Camera', backrearcamera: 'Main Camera',
  selfiecamera: 'Selfie Camera', frontcamera: 'Selfie Camera',
  video: 'Video', videorecording: 'Video',
  chipset: 'Chipset', processor: 'Chipset', cpu: 'CPU', soc: 'Chipset',
  gpu: 'GPU',
  os: 'OS', operatingsystem: 'OS', androidversion: 'OS',
  ram: 'RAM', memory: 'RAM',
  storage: 'Internal', internalstorage: 'Internal', internal: 'Internal', rom: 'Internal',
  cardslot: 'Card slot', expandablestorage: 'Card slot', sdcard: 'Card slot',
  battery: 'Battery', batterycapacity: 'Battery', batterycapacitymah: 'Battery', batterymah: 'Battery',
  charging: 'Charging', fastcharging: 'Charging', chargingspeed: 'Charging',
  weight: 'Weight', weightg: 'Weight', mobileweight: 'Weight',
  dimensions: 'Dimensions',
  build: 'Build', body: 'Build',
  sim: 'SIM', simtype: 'SIM',
  technology: 'Technology', network: 'Technology', networktechnology: 'Technology',
  wlan: 'WLAN', wifi: 'WLAN',
  bluetooth: 'Bluetooth', nfc: 'NFC', usb: 'USB', gps: 'GPS',
  sensors: 'Sensors', loudspeaker: 'Loudspeaker', colors: 'Colors', colours: 'Colors',
  announced: 'Announced', launchedyear: 'Announced', launchyear: 'Announced', releasedate: 'Announced', releaseyear: 'Announced', launched: 'Announced',
  status: 'Status',
}

export interface CsvPhone {
  name: string
  imageUrl: string
  specs: Record<string, string>
  skippedColumns: string[]
}

export function csvToPhones(text: string): { phones: CsvPhone[]; headers: string[]; unmapped: string[] } {
  const rows = parseCsv(text)
  if (rows.length < 2) return { phones: [], headers: [], unmapped: [] }
  const headers = rows[0].map((h) => h.trim())
  const map = headers.map((h) => ALIASES[norm(h)] || '')
  const unmapped = headers.filter((_, i) => !map[i] && headers[i])

  const phones: CsvPhone[] = []
  for (const r of rows.slice(1)) {
    const specs: Record<string, string> = {}
    let model = ''
    let brand = ''
    let image = ''
    map.forEach((key, i) => {
      const v = (r[i] || '').replace(/\s+/g, ' ').trim()
      if (!v || /^(n\/?a|nan|null|none|-+|unknown)$/i.test(v)) return
      if (key === '__model') model = model || v
      else if (key === '__brand') brand = brand || v
      else if (key === '__image') image = image || v
      else if (key && !specs[key]) specs[key] = v
    })
    if (!model) continue
    // plain numbers get their unit from the column name
    headers.forEach((h, i) => {
      const key = map[i]
      const v = (r[i] || '').trim()
      if (!key || !v || !/^\d+(\.\d+)?$/.test(v)) return
      const hn = norm(h)
      if (key === 'Battery' && !/mah/i.test(specs.Battery)) specs.Battery = `${v} mAh`
      if (key === 'Weight' && !/\bg\b|gram/i.test(specs.Weight)) specs.Weight = `${v} g`
      if (key === 'RAM' && !/gb|mb/i.test(specs.RAM)) specs.RAM = `${v}GB`
      if (key === 'Internal' && !/gb|tb|mb/i.test(specs.Internal)) specs.Internal = `${v}GB`
      if (key === 'Display Size' && !/inch|"/i.test(specs['Display Size'])) specs['Display Size'] = `${v} inches`
      if (key === 'Refresh Rate' && !/hz/i.test(specs['Refresh Rate'])) specs['Refresh Rate'] = `${v} Hz`
      void hn
    })
    if (specs.Internal) specs.Storage = specs.Internal
    if (specs.RAM && specs.Internal && !/ram/i.test(specs.Internal)) {
      specs.Internal = `${specs.Internal} ${specs.RAM.replace(/\s*RAM$/i, '')} RAM`
    }
    if (specs.RAM && !/ram/i.test(specs.RAM)) specs.RAM = `${specs.RAM} RAM`
    const title = brand && !model.toLowerCase().startsWith(brand.toLowerCase()) ? `${brand} ${model}` : model
    phones.push({ name: title, imageUrl: image, specs, skippedColumns: [] })
  }
  return { phones, headers, unmapped }
}

/** Same rule as the website importer: a row needs a few real facts before a post is made. */
export function csvRealCount(specs: Record<string, string>): number {
  const keys = ['Display Type', 'Display Size', 'Main Camera', 'Chipset', 'OS', 'Internal', 'Battery', 'Dimensions', 'Weight', 'SIM', 'Technology']
  return keys.filter((k) => specs[k]).length
}
