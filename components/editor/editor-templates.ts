/**
 * Pre-built Rich Content Templates for Pricesupdates CMS Editor
 * Tailored for Pakistani & International market price intelligence, product reviews, and specs.
 */

export interface EditorTemplate {
  id: string
  name: string
  category: string
  icon: string
  html: string
}

export const EDITOR_TEMPLATES: EditorTemplate[] = [
  // 1. Mobile Phones
  {
    id: 'mobile-specs',
    name: 'Mobile Phone Specs & Price Table',
    category: 'Product Specs',
    icon: 'Smartphone',
    html: `
<div class="my-6 p-5 rounded-2xl border border-blue-500/30 bg-blue-500/5">
  <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Official Mobile Rate Guide</span>
      <h3 class="text-xl font-extrabold text-foreground mt-0.5">Model Name — Price &amp; Key Specs</h3>
    </div>
    <div class="text-right">
      <span class="text-xs text-muted-foreground block">Starting Expected Price</span>
      <strong class="text-2xl font-black text-blue-600 dark:text-blue-400">Rs. 89,999</strong>
    </div>
  </div>

  <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
    <div class="p-3 rounded-xl bg-background border border-border text-center">
      <span class="text-[11px] text-muted-foreground block">Display</span>
      <strong class="text-sm font-bold text-foreground">6.7" AMOLED 120Hz</strong>
    </div>
    <div class="p-3 rounded-xl bg-background border border-border text-center">
      <span class="text-[11px] text-muted-foreground block">RAM &amp; Storage</span>
      <strong class="text-sm font-bold text-foreground">8GB / 256GB</strong>
    </div>
    <div class="p-3 rounded-xl bg-background border border-border text-center">
      <span class="text-[11px] text-muted-foreground block">Main Camera</span>
      <strong class="text-sm font-bold text-foreground">50MP OIS + 8MP</strong>
    </div>
    <div class="p-3 rounded-xl bg-background border border-border text-center">
      <span class="text-[11px] text-muted-foreground block">Battery &amp; Speed</span>
      <strong class="text-sm font-bold text-foreground">5,000 mAh · 67W</strong>
    </div>
  </div>

  <table class="w-full my-4 border-collapse border border-border text-sm rounded-lg overflow-hidden">
    <thead>
      <tr class="bg-muted">
        <th class="p-3 border border-border font-bold text-left">Specification Field</th>
        <th class="p-3 border border-border font-bold text-left">Verified Technical Details</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="p-2.5 border border-border font-semibold">Processor / Chipset</td><td class="p-2.5 border border-border">Octa-Core 4nm Flagship Architecture</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Operating System</td><td class="p-2.5 border border-border">Android 15 with 4 Years OS Updates</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Selfie Camera</td><td class="p-2.5 border border-border">32MP Wide Angle with 4K Video</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Build &amp; Protection</td><td class="p-2.5 border border-border">Gorilla Glass Victus 2, IP68 Dust/Water Resistant</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">PTA Approval Status</td><td class="p-2.5 border border-border">Official PTA Approved / Dual SIM eSIM</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Available Colours</td><td class="p-2.5 border border-border">Titanium Gray, Midnight Black, Emerald Green</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Official Warranty</td><td class="p-2.5 border border-border">1 Year Official Brand Warranty (Airlink / Muller &amp; Phipps)</td></tr>
    </tbody>
  </table>

  <h4 class="font-bold text-sm text-foreground mt-4 mb-2">Pakistan PTA Price Breakdown</h4>
  <table class="w-full border-collapse border border-border text-xs rounded-lg overflow-hidden">
    <thead>
      <tr class="bg-muted">
        <th class="p-2 border border-border text-left">Variant / Option</th>
        <th class="p-2 border border-border text-left">Handset Cost</th>
        <th class="p-2 border border-border text-left">PTA Tax (Passport / CNIC)</th>
        <th class="p-2 border border-border text-left">Final Retail Total</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="p-2 border border-border font-medium">8GB + 256GB (Official PTA)</td><td class="p-2 border border-border">Rs. 89,999</td><td class="p-2 border border-border">Included</td><td class="p-2 border border-border font-bold text-emerald-600">Rs. 89,999</td></tr>
      <tr><td class="p-2 border border-border font-medium">8GB + 256GB (Non-PTA / Global)</td><td class="p-2 border border-border">Rs. 64,000</td><td class="p-2 border border-border">Rs. 28,500 (approx)</td><td class="p-2 border border-border font-bold">Rs. 92,500</td></tr>
    </tbody>
  </table>
</div>
`,
  },

  // 2. Laptops & MacBooks
  {
    id: 'laptop-specs',
    name: 'Laptop & MacBook Specs & Price Table',
    category: 'Product Specs',
    icon: 'Laptop',
    html: `
<div class="my-6 p-5 rounded-2xl border border-indigo-500/30 bg-indigo-500/5">
  <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Laptops &amp; Ultrabooks Rate Guide</span>
      <h3 class="text-xl font-extrabold text-foreground mt-0.5">Laptop Model Name — Price &amp; Configurations</h3>
    </div>
    <div class="text-right">
      <span class="text-xs text-muted-foreground block">Verified Market Price</span>
      <strong class="text-2xl font-black text-indigo-600 dark:text-indigo-400">Rs. 245,000</strong>
    </div>
  </div>

  <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
    <div class="p-3 rounded-xl bg-background border border-border text-center">
      <span class="text-[11px] text-muted-foreground block">Processor (CPU)</span>
      <strong class="text-sm font-bold text-foreground">Intel Core i7 14th Gen</strong>
    </div>
    <div class="p-3 rounded-xl bg-background border border-border text-center">
      <span class="text-[11px] text-muted-foreground block">Graphics (GPU)</span>
      <strong class="text-sm font-bold text-foreground">NVIDIA RTX 4060 8GB</strong>
    </div>
    <div class="p-3 rounded-xl bg-background border border-border text-center">
      <span class="text-[11px] text-muted-foreground block">RAM &amp; SSD</span>
      <strong class="text-sm font-bold text-foreground">16GB DDR5 · 1TB NVMe</strong>
    </div>
    <div class="p-3 rounded-xl bg-background border border-border text-center">
      <span class="text-[11px] text-muted-foreground block">Display</span>
      <strong class="text-sm font-bold text-foreground">15.6" QHD 165Hz IPS</strong>
    </div>
  </div>

  <table class="w-full my-4 border-collapse border border-border text-sm rounded-lg overflow-hidden">
    <thead>
      <tr class="bg-muted">
        <th class="p-3 border border-border font-bold text-left">Component</th>
        <th class="p-3 border border-border font-bold text-left">Detailed Technical Specification</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="p-2.5 border border-border font-semibold">Processor Specs</td><td class="p-2.5 border border-border">14 Cores (6P + 8E), Up to 5.0 GHz Turbo Boost</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Memory Expandability</td><td class="p-2.5 border border-border">2x SO-DIMM Slots, Upgradeable up to 64GB DDR5</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Storage Expansion</td><td class="p-2.5 border border-border">Dual M.2 PCIe Gen 4x4 NVMe SSD Slots</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Keyboard &amp; Trackpad</td><td class="p-2.5 border border-border">Per-Key RGB Backlit Keyboard with Precision Glass Trackpad</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Ports &amp; Connectivity</td><td class="p-2.5 border border-border">Thunderbolt 4, 3x USB 3.2, HDMI 2.1, RJ-45 LAN, Wi-Fi 6E</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Battery &amp; Charger</td><td class="p-2.5 border border-border">80Whr Battery, 230W Slim AC Adapter (Up to 7 hrs runtime)</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Weight &amp; Chassis</td><td class="p-2.5 border border-border">2.1 kg, Anodized Aluminium Lid &amp; Polycarbonate Base</td></tr>
    </tbody>
  </table>
</div>
`,
  },

  // 3. Cars & Automobiles
  {
    id: 'car-specs',
    name: 'Cars & Automobiles Price & Specs',
    category: 'Product Specs',
    icon: 'Car',
    html: `
<div class="my-6 p-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5">
  <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Automotive Price Guide</span>
      <h3 class="text-xl font-extrabold text-foreground mt-0.5">Vehicle Model Name — Ex-Factory &amp; On-Road Price</h3>
    </div>
    <div class="text-right">
      <span class="text-xs text-muted-foreground block">Ex-Factory Starting Price</span>
      <strong class="text-2xl font-black text-emerald-600 dark:text-emerald-400">Rs. 6,850,000</strong>
    </div>
  </div>

  <table class="w-full my-4 border-collapse border border-border text-sm rounded-lg overflow-hidden">
    <thead>
      <tr class="bg-muted">
        <th class="p-3 border border-border font-bold text-left">Variant Name</th>
        <th class="p-3 border border-border font-bold text-left">Engine &amp; Gearbox</th>
        <th class="p-3 border border-border font-bold text-left">Ex-Factory Price</th>
        <th class="p-3 border border-border font-bold text-left">Filer On-Road Estimate</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="p-2.5 border border-border font-semibold">1.5L Standard MT</td><td class="p-2.5 border border-border">1498cc Manual (118 hp)</td><td class="p-2.5 border border-border font-bold">Rs. 5,999,000</td><td class="p-2.5 border border-border">Rs. 6,280,000</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">1.5L CVT Executive</td><td class="p-2.5 border border-border">1498cc Automatic CVT</td><td class="p-2.5 border border-border font-bold">Rs. 6,450,000</td><td class="p-2.5 border border-border">Rs. 6,750,000</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">1.5L Turbo RS Flagship</td><td class="p-2.5 border border-border">1498cc Turbocharged CVT (176 hp)</td><td class="p-2.5 border border-border font-bold text-emerald-600">Rs. 7,350,000</td><td class="p-2.5 border border-border">Rs. 7,720,000</td></tr>
    </tbody>
  </table>

  <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
    <div class="p-2.5 rounded-lg bg-background border border-border"><strong>Fuel Economy:</strong> 12 - 16 km/L</div>
    <div class="p-2.5 rounded-lg bg-background border border-border"><strong>Fuel Tank:</strong> 47 Litres</div>
    <div class="p-2.5 rounded-lg bg-background border border-border"><strong>Ground Clearance:</strong> 165 mm</div>
    <div class="p-2.5 rounded-lg bg-background border border-border"><strong>Airbags:</strong> 6 SRS Airbags</div>
  </div>
</div>
`,
  },

  // 4. Bikes & Motorcycles
  {
    id: 'bike-specs',
    name: 'Bikes & Motorcycles Price & Specs',
    category: 'Product Specs',
    icon: 'Bike',
    html: `
<div class="my-6 p-5 rounded-2xl border border-amber-500/30 bg-amber-500/5">
  <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Two-Wheeler Rate Guide</span>
      <h3 class="text-xl font-extrabold text-foreground mt-0.5">Motorcycle Model Name — Price &amp; Mileage</h3>
    </div>
    <div class="text-right">
      <span class="text-xs text-muted-foreground block">Current Showroom Price</span>
      <strong class="text-2xl font-black text-amber-600 dark:text-amber-400">Rs. 235,000</strong>
    </div>
  </div>

  <table class="w-full my-4 border-collapse border border-border text-sm rounded-lg overflow-hidden">
    <thead>
      <tr class="bg-muted">
        <th class="p-3 border border-border font-bold text-left">Parameter</th>
        <th class="p-3 border border-border font-bold text-left">Technical Specification</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="p-2.5 border border-border font-semibold">Engine Type</td><td class="p-2.5 border border-border">4-Stroke Single Cylinder Air-Cooled Overhead Valve</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Displacement</td><td class="p-2.5 border border-border">124cc (Bore &amp; Stroke: 56.5 x 49.5 mm)</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Transmission</td><td class="p-2.5 border border-border">5-Speed Constant Mesh Gearbox</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Starting System</td><td class="p-2.5 border border-border">Electric Self-Start &amp; Kick Start</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Fuel Average (Economy)</td><td class="p-2.5 border border-border">40 - 48 km per Litre (tested in city traffic)</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Fuel Tank Capacity</td><td class="p-2.5 border border-border">13.0 Litres (Reserve: 2.0 Litres)</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Brakes &amp; Suspension</td><td class="p-2.5 border border-border">Front Hydraulic Disc / Rear Drum · Telescopic Fork &amp; Swing Arm</td></tr>
    </tbody>
  </table>
</div>
`,
  },

  // 5. Solar Panels & Inverters
  {
    id: 'solar-specs',
    name: 'Solar Panels & Inverters Price Table',
    category: 'Energy & Power',
    icon: 'Sun',
    html: `
<div class="my-6 p-5 rounded-2xl border border-yellow-500/30 bg-yellow-500/5">
  <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-yellow-600 dark:text-yellow-400">Solar Energy Market Rates</span>
      <h3 class="text-xl font-extrabold text-foreground mt-0.5">Tier-1 Solar Panels &amp; Inverters Rate Card</h3>
    </div>
    <div class="text-right">
      <span class="text-xs text-muted-foreground block">Average Per Watt Rate</span>
      <strong class="text-2xl font-black text-yellow-600 dark:text-yellow-400">Rs. 32 / Watt</strong>
    </div>
  </div>

  <h4 class="font-bold text-sm text-foreground mt-4 mb-2">Tier-1 Solar Panels (N-Type &amp; Bifacial)</h4>
  <table class="w-full border-collapse border border-border text-xs rounded-lg overflow-hidden mb-5">
    <thead>
      <tr class="bg-muted">
        <th class="p-2.5 border border-border text-left">Brand &amp; Model</th>
        <th class="p-2.5 border border-border text-left">Cell Technology</th>
        <th class="p-2.5 border border-border text-left">Wattage</th>
        <th class="p-2.5 border border-border text-left">Efficiency</th>
        <th class="p-2.5 border border-border text-left">Rate per Watt</th>
        <th class="p-2.5 border border-border text-left">Total Panel Price</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="p-2 border border-border font-semibold">Longi Hi-MO 6 Explorer</td><td class="p-2 border border-border">HPBC Mono</td><td class="p-2 border border-border">580W</td><td class="p-2 border border-border">22.5%</td><td class="p-2 border border-border font-bold">Rs. 31.50</td><td class="p-2 border border-border font-bold text-emerald-600">Rs. 18,270</td></tr>
      <tr><td class="p-2 border border-border font-semibold">Jinko Tiger Neo N-Type</td><td class="p-2 border border-border">TOPCon Bifacial</td><td class="p-2 border border-border">585W</td><td class="p-2 border border-border">22.8%</td><td class="p-2 border border-border font-bold">Rs. 32.00</td><td class="p-2 border border-border font-bold text-emerald-600">Rs. 18,720</td></tr>
      <tr><td class="p-2 border border-border font-semibold">Canadian Solar HiKu7</td><td class="p-2 border border-border">Bifacial Dual-Glass</td><td class="p-2 border border-border">600W</td><td class="p-2 border border-border">21.6%</td><td class="p-2 border border-border font-bold">Rs. 31.00</td><td class="p-2 border border-border font-bold text-emerald-600">Rs. 18,600</td></tr>
    </tbody>
  </table>

  <h4 class="font-bold text-sm text-foreground mt-4 mb-2">Solar Inverters (On-Grid &amp; Hybrid)</h4>
  <table class="w-full border-collapse border border-border text-xs rounded-lg overflow-hidden">
    <thead>
      <tr class="bg-muted">
        <th class="p-2.5 border border-border text-left">Inverter Model</th>
        <th class="p-2.5 border border-border text-left">System Type</th>
        <th class="p-2.5 border border-border text-left">Capacity</th>
        <th class="p-2.5 border border-border text-left">Net Metering</th>
        <th class="p-2.5 border border-border text-left">Retail Price</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="p-2 border border-border font-semibold">Inverex Nitrox 6kW</td><td class="p-2 border border-border">Hybrid IP65</td><td class="p-2 border border-border">6 kW</td><td class="p-2 border border-border">Supported</td><td class="p-2 border border-border font-bold">Rs. 375,000</td></tr>
      <tr><td class="p-2 border border-border font-semibold">Growatt MID 10KTL3-X</td><td class="p-2 border border-border">On-Grid 3-Phase</td><td class="p-2 border border-border">10 kW</td><td class="p-2 border border-border">Three-Phase Approved</td><td class="p-2 border border-border font-bold">Rs. 310,000</td></tr>
      <tr><td class="p-2 border border-border font-semibold">Huawei SUN2000-10KTL</td><td class="p-2 border border-border">Smart On-Grid</td><td class="p-2 border border-border">10 kW</td><td class="p-2 border border-border">Built-in AI AFCI</td><td class="p-2 border border-border font-bold">Rs. 385,000</td></tr>
    </tbody>
  </table>
</div>
`,
  },

  // 6. Batteries (UPS & Tubular)
  {
    id: 'battery-specs',
    name: 'Batteries (UPS & Tubular) Price Table',
    category: 'Energy & Power',
    icon: 'Battery',
    html: `
<div class="my-6 p-5 rounded-2xl border border-orange-500/30 bg-orange-500/5">
  <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">Battery &amp; Backup Guide</span>
      <h3 class="text-xl font-extrabold text-foreground mt-0.5">Deep Cycle Tubular &amp; Solar Battery Rates</h3>
    </div>
    <div class="text-right">
      <span class="text-xs text-muted-foreground block">Old Scrap Exchange Value</span>
      <strong class="text-2xl font-black text-orange-600 dark:text-orange-400">Rs. 450 / kg</strong>
    </div>
  </div>

  <table class="w-full my-4 border-collapse border border-border text-sm rounded-lg overflow-hidden">
    <thead>
      <tr class="bg-muted">
        <th class="p-3 border border-border font-bold text-left">Model Name</th>
        <th class="p-3 border border-border font-bold text-left">Capacity (Ah)</th>
        <th class="p-3 border border-border font-bold text-left">Battery Type</th>
        <th class="p-3 border border-border font-bold text-left">Warranty</th>
        <th class="p-3 border border-border font-bold text-left">Retail Price</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="p-2.5 border border-border font-semibold">Phoenix TX 1800</td><td class="p-2.5 border border-border">185 Ah</td><td class="p-2.5 border border-border">Tall Tubular Deep Cycle</td><td class="p-2.5 border border-border">1 Year</td><td class="p-2.5 border border-border font-bold">Rs. 62,500</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Osaka Platinum 200Ah</td><td class="p-2.5 border border-border">200 Ah</td><td class="p-2.5 border border-border">Heavy Duty Tubular</td><td class="p-2.5 border border-border">1 Year</td><td class="p-2.5 border border-border font-bold">Rs. 66,000</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Daewoo DLS-240</td><td class="p-2.5 border border-border">220 Ah</td><td class="p-2.5 border border-border">100% Maintenance Free (Dry)</td><td class="p-2.5 border border-border">1 Year</td><td class="p-2.5 border border-border font-bold">Rs. 71,000</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Narada 48V 100Ah Lithium</td><td class="p-2.5 border border-border">100 Ah (4.8 kWh)</td><td class="p-2.5 border border-border">LiFePO4 Lithium Iron</td><td class="p-2.5 border border-border">5 Years</td><td class="p-2.5 border border-border font-bold text-emerald-600">Rs. 340,000</td></tr>
    </tbody>
  </table>
</div>
`,
  },

  // 7. Restaurant Menu & Deals
  {
    id: 'restaurant-menu',
    name: 'Restaurant Menu & Deals Rate Table',
    category: 'Food & Dining',
    icon: 'Utensils',
    html: `
<div class="my-6 p-5 rounded-2xl border border-rose-500/30 bg-rose-500/5">
  <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">Dining &amp; Menu Card</span>
      <h3 class="text-xl font-extrabold text-foreground mt-0.5">Restaurant Name — Full Menu Rates &amp; Family Deals</h3>
    </div>
    <div class="text-right">
      <span class="text-xs text-muted-foreground block">Branch Locations</span>
      <strong class="text-base font-bold text-foreground">Karachi · Lahore · Islamabad</strong>
    </div>
  </div>

  <h4 class="font-bold text-sm text-foreground mt-4 mb-2">Signature Mains &amp; Platters</h4>
  <table class="w-full border-collapse border border-border text-xs rounded-lg overflow-hidden mb-4">
    <thead>
      <tr class="bg-muted">
        <th class="p-2.5 border border-border text-left">Item Name</th>
        <th class="p-2.5 border border-border text-left">Description / Serving</th>
        <th class="p-2.5 border border-border text-left">Portion Size</th>
        <th class="p-2.5 border border-border text-left">Price (PKR)</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="p-2 border border-border font-semibold">Special Chicken Karahi</td><td class="p-2 border border-border">Desi ghee, fresh tomatoes and green chilies</td><td class="p-2 border border-border">1 KG (Full)</td><td class="p-2 border border-border font-bold">Rs. 2,250</td></tr>
      <tr><td class="p-2 border border-border font-semibold">Mutton Chops BBQ</td><td class="p-2 border border-border">Tender marinated ribs grilled on charcoal</td><td class="p-2 border border-border">6 Pieces</td><td class="p-2 border border-border font-bold">Rs. 2,850</td></tr>
      <tr><td class="p-2 border border-border font-semibold">Chicken Handi Makhni</td><td class="p-2 border border-border">Boneless creamy gravy served in clay pot</td><td class="p-2 border border-border">Half KG</td><td class="p-2 border border-border font-bold">Rs. 1,450</td></tr>
      <tr><td class="p-2 border border-border font-semibold">Grand Family Platter</td><td class="p-2 border border-border">Kababs, Malai Boti, Karahi, Roghni Naan &amp; Drinks</td><td class="p-2 border border-border">Serves 4 - 5</td><td class="p-2 border border-border font-bold text-emerald-600">Rs. 6,499</td></tr>
    </tbody>
  </table>

  <p class="text-xs text-muted-foreground italic">Note: Prices are exclusive of provincial sales tax (PST 16% / 15%). Service charges may apply for dine-in.</p>
</div>
`,
  },

  // 8. Hotels & Room Stays
  {
    id: 'hotel-rates',
    name: 'Hotel & Hostel Room Rates Table',
    category: 'Travel & Hospitality',
    icon: 'Hotel',
    html: `
<div class="my-6 p-5 rounded-2xl border border-cyan-500/30 bg-cyan-500/5">
  <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">Accommodations &amp; Stay Guide</span>
      <h3 class="text-xl font-extrabold text-foreground mt-0.5">Hotel / Hostel Name — Nightly Room Rates</h3>
    </div>
    <div class="text-right">
      <span class="text-xs text-muted-foreground block">Check-in / Check-out</span>
      <strong class="text-sm font-bold text-foreground">02:00 PM / 12:00 PM</strong>
    </div>
  </div>

  <table class="w-full my-4 border-collapse border border-border text-sm rounded-lg overflow-hidden">
    <thead>
      <tr class="bg-muted">
        <th class="p-3 border border-border font-bold text-left">Room Category</th>
        <th class="p-3 border border-border font-bold text-left">Occupancy</th>
        <th class="p-3 border border-border font-bold text-left">Key Amenities Included</th>
        <th class="p-3 border border-border font-bold text-left">Rate per Night</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="p-2.5 border border-border font-semibold">Standard Deluxe Room</td><td class="p-2.5 border border-border">2 Guests</td><td class="p-2.5 border border-border">King Bed, AC, Wi-Fi, Breakfast Included</td><td class="p-2.5 border border-border font-bold">Rs. 14,500</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Executive Business Suite</td><td class="p-2.5 border border-border">2 - 3 Guests</td><td class="p-2.5 border border-border">Living Lounge, Work Desk, Airport Transfer</td><td class="p-2.5 border border-border font-bold">Rs. 24,000</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Presidential Family Suite</td><td class="p-2.5 border border-border">4 Guests</td><td class="p-2.5 border border-border">2 Master Bedrooms, Dining area, Balcony View</td><td class="p-2.5 border border-border font-bold text-emerald-600">Rs. 42,000</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Student / Hostel Bed</td><td class="p-2.5 border border-border">Shared Room</td><td class="p-2.5 border border-border">Secure Locker, 24/7 Security, Shared Washroom</td><td class="p-2.5 border border-border font-bold">Rs. 18,000 / month</td></tr>
    </tbody>
  </table>
</div>
`,
  },

  // 9. Celebrity Net Worth Profile
  {
    id: 'celebrity-bio',
    name: 'Celebrity Net Worth & Bio Card',
    category: 'Biographies',
    icon: 'Sparkles',
    html: `
<div class="my-6 p-5 rounded-2xl border border-purple-500/30 bg-purple-500/5">
  <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">Financial Intelligence Profile</span>
      <h3 class="text-xl font-extrabold text-foreground mt-0.5">Celebrity Full Name — Estimated Net Worth</h3>
    </div>
    <div class="text-right">
      <span class="text-xs text-muted-foreground block">Estimated Net Worth</span>
      <strong class="text-2xl font-black text-purple-600 dark:text-purple-400">$140 Million USD</strong>
    </div>
  </div>

  <table class="w-full my-4 border-collapse border border-border text-sm rounded-lg overflow-hidden">
    <thead>
      <tr class="bg-muted">
        <th class="p-3 border border-border font-bold text-left">Biography Metric</th>
        <th class="p-3 border border-border font-bold text-left">Verified Profile Record</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="p-2.5 border border-border font-semibold">Date of Birth &amp; Age</td><td class="p-2.5 border border-border">Born October 14, 1985 (Age: 40 Years)</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Primary Profession</td><td class="p-2.5 border border-border">Actor, Producer &amp; Venture Investor</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Annual Income / Earnings</td><td class="p-2.5 border border-border">$18 Million - $25 Million per year</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Primary Wealth Sources</td><td class="p-2.5 border border-border">Film Royalties, Production Company Equity, Brand Sponsorships</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Key Real Estate Assets</td><td class="p-2.5 border border-border">Luxury Beverly Hills Villa ($12.5M), London Penthouse</td></tr>
    </tbody>
  </table>
</div>
`,
  },

  // 10. Water Pumps & Industrial Motors
  {
    id: 'water-pumps',
    name: 'Water Pumps & Motors Specs Table',
    category: 'Industrial',
    icon: 'Droplets',
    html: `
<div class="my-6 p-5 rounded-2xl border border-teal-500/30 bg-teal-500/5">
  <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">Pumps &amp; Motors Guide</span>
      <h3 class="text-xl font-extrabold text-foreground mt-0.5">Water Pump Model — Horsepower &amp; Flow Rates</h3>
    </div>
    <div class="text-right">
      <span class="text-xs text-muted-foreground block">Retail Market Price</span>
      <strong class="text-2xl font-black text-teal-600 dark:text-teal-400">Rs. 28,500</strong>
    </div>
  </div>

  <table class="w-full my-4 border-collapse border border-border text-sm rounded-lg overflow-hidden">
    <thead>
      <tr class="bg-muted">
        <th class="p-3 border border-border font-bold text-left">Technical Parameter</th>
        <th class="p-3 border border-border font-bold text-left">Manufacturer Rating</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="p-2.5 border border-border font-semibold">Power Output</td><td class="p-2.5 border border-border">1.5 Horsepower (HP) / 1.1 kW</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Pump Architecture</td><td class="p-2.5 border border-border">Centrifugal Monoblock High-Head Pump</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Motor Winding</td><td class="p-2.5 border border-border">100% Pure Electrolytic Copper Winding</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Maximum Head / Height</td><td class="p-2.5 border border-border">120 Feet (36 Metres)</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Flow Rate (Discharge)</td><td class="p-2.5 border border-border">180 Litres per Minute</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Inlet &amp; Outlet Diameter</td><td class="p-2.5 border border-border">1.25" x 1" Standard Threaded Joints</td></tr>
      <tr><td class="p-2.5 border border-border font-semibold">Warranty</td><td class="p-2.5 border border-border">1 Year Replacement Warranty</td></tr>
    </tbody>
  </table>
</div>
`,
  },

  // 11. FAQ Accordion Block
  {
    id: 'faq-block',
    name: '5-Question SEO FAQ Accordion',
    category: 'SEO Components',
    icon: 'HelpCircle',
    html: `
<div class="my-6 p-5 rounded-2xl border border-border bg-card">
  <h3 class="text-lg font-bold text-foreground mb-4">Frequently Asked Questions (FAQs)</h3>

  <div class="space-y-4">
    <div class="p-4 rounded-xl bg-muted/30 border border-border/60">
      <h4 class="font-bold text-sm text-foreground mb-1">1. What is the official retail price in Pakistan?</h4>
      <p class="text-xs text-muted-foreground">The official retail price starts at Rs. [Enter Price]. However, market promotional rates and offline dealer discounts may vary by Rs. 2,000 to Rs. 5,000 depending on location.</p>
    </div>

    <div class="p-4 rounded-xl bg-muted/30 border border-border/60">
      <h4 class="font-bold text-sm text-foreground mb-1">2. Is this product officially PTA approved?</h4>
      <p class="text-xs text-muted-foreground">Yes, units imported through official distributor channels carry valid PTA approval with dual physical SIM / eSIM activation enabled out of the box.</p>
    </div>

    <div class="p-4 rounded-xl bg-muted/30 border border-border/60">
      <h4 class="font-bold text-sm text-foreground mb-1">3. What warranty is provided with the purchase?</h4>
      <p class="text-xs text-muted-foreground">Official purchases include a standard 12-month brand warranty covering manufacturer defects and component servicing across authorized service centers.</p>
    </div>

    <div class="p-4 rounded-xl bg-muted/30 border border-border/60">
      <h4 class="font-bold text-sm text-foreground mb-1">4. How does the performance compare with the previous model?</h4>
      <p class="text-xs text-muted-foreground">Benchmarks demonstrate a 25% uplift in processing efficiency and roughly 30% faster battery replenishment compared to the previous generation.</p>
    </div>

    <div class="p-4 rounded-xl bg-muted/30 border border-border/60">
      <h4 class="font-bold text-sm text-foreground mb-1">5. Where can I buy original stock safely?</h4>
      <p class="text-xs text-muted-foreground">Always purchase from authorized retail outlets, official brand flagship webstores, or certified partner dealerships to avoid repackaged or grey-market stock.</p>
    </div>
  </div>
</div>
`,
  },
]
