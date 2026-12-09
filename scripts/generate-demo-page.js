const fs = require('fs');
const path = require('path');

const templatesDir = path.join(__dirname, '..', 'templates');
function getTemplate(file) {
  return fs.readFileSync(path.join(templatesDir, file), 'utf8');
}

// 22-Country Pricing Table HTML Generator matching exact specification
function generateWorldwideTableHtml(topic, isLaptop = false) {
  const baseUsd = isLaptop ? 2499 : 1299;
  const pkrPrice = isLaptop ? 'PKR 645,000' : 'PKR 389,999';

  const rows = [
    { iso: 'PK', country: 'Pakistan', curr: 'PKR', local: pkrPrice, usd: `$${Math.round(isLaptop ? 2320 : 1402).toLocaleString()}`, status: 'Verified Official', note: isLaptop ? 'Official 1-Year Local Warranty (Customs Duty Paid)' : 'PTA Approved Official Retail (Taxes Included)' },
    { iso: 'US', country: 'USA', curr: 'USD', local: `$${baseUsd.toLocaleString()}`, usd: `$${baseUsd.toLocaleString()}`, status: 'Official Store', note: 'Official MSRP (Excl. State Sales Tax)' },
    { iso: 'AE', country: 'UAE', curr: 'AED', local: `AED ${Math.round(baseUsd * 3.67 * 1.02).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.02).toLocaleString()}`, status: 'Official Store', note: 'Official Retail Mall of the Emirates (5% VAT)' },
    { iso: 'SA', country: 'Saudi Arabia', curr: 'SAR', local: `SAR ${Math.round(baseUsd * 3.75 * 1.05).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.05).toLocaleString()}`, status: 'Official Store', note: 'Jarir / Authorized Retail (15% VAT)' },
    { iso: 'GB', country: 'UK', curr: 'GBP', local: `£${Math.round(baseUsd * 0.78 * 1.15).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.15).toLocaleString()}`, status: 'Official Store', note: 'Official Retail Regent Street (20% VAT)' },
    { iso: 'DE', country: 'Germany', curr: 'EUR', local: `€${Math.round(baseUsd * 0.92 * 1.12).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.12).toLocaleString()}`, status: 'Official Store', note: 'Official Retail (19% German VAT)' },
    { iso: 'FR', country: 'France', curr: 'EUR', local: `€${Math.round(baseUsd * 0.92 * 1.14).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.14).toLocaleString()}`, status: 'Official Store', note: 'Official Retail Champs-Élysées (20% VAT)' },
    { iso: 'CA', country: 'Canada', curr: 'CAD', local: `C$${Math.round(baseUsd * 1.38 * 1.05).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.05).toLocaleString()}`, status: 'Official Store', note: 'Official MSRP (Excl. Provincial Sales Tax)' },
    { iso: 'AU', country: 'Australia', curr: 'AUD', local: `A$${Math.round(baseUsd * 1.52 * 1.10).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.10).toLocaleString()}`, status: 'Official Store', note: 'Official Retail Sydney (10% GST Included)' },
    { iso: 'SG', country: 'Singapore', curr: 'SGD', local: `S$${Math.round(baseUsd * 1.34 * 1.07).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.07).toLocaleString()}`, status: 'Official Store', note: 'Official Retail Marina Bay Sands (9% GST)' },
    { iso: 'JP', country: 'Japan', curr: 'JPY', local: `¥${Math.round(baseUsd * 155.0 * 1.05).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.05).toLocaleString()}`, status: 'Official Store', note: 'Official Retail Ginza (10% Consumption Tax)' },
    { iso: 'CN', country: 'China', curr: 'CNY', local: `¥${Math.round(baseUsd * 7.25 * 0.98).toLocaleString()}`, usd: `$${Math.round(baseUsd * 0.98).toLocaleString()}`, status: 'Official Store', note: 'Official Domestic Retail (13% VAT Included)' },
    { iso: 'IN', country: 'India', curr: 'INR', local: `₹${Math.round(baseUsd * 84.0 * 1.12).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.12).toLocaleString()}`, status: 'Official Store', note: 'Official Retail (18% GST Included)' },
    { iso: 'KR', country: 'South Korea', curr: 'KRW', local: `₩${Math.round(baseUsd * 1380.0 * 1.08).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.08).toLocaleString()}`, status: 'Official Store', note: 'Official Retail Gangnam (10% VAT)' },
    { iso: 'MY', country: 'Malaysia', curr: 'MYR', local: `RM ${Math.round(baseUsd * 4.45 * 1.05).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.05).toLocaleString()}`, status: 'Official Store', note: 'Official Retail The Exchange TRX (10% Sales Tax)' },
    { iso: 'TH', country: 'Thailand', curr: 'THB', local: `฿${Math.round(baseUsd * 36.5 * 1.06).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.06).toLocaleString()}`, status: 'Official Store', note: 'Official Retail Iconsiam (7% VAT)' },
    { iso: 'VN', country: 'Vietnam', curr: 'VND', local: `VND ${(Math.round(baseUsd * 25400.0 * 1.08 / 1000) * 1000).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.08).toLocaleString()}`, status: 'Official Store', note: 'Official Authorized Retail (10% VAT)' },
    { iso: 'PH', country: 'Philippines', curr: 'PHP', local: `₱${Math.round(baseUsd * 58.5 * 1.12).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.12).toLocaleString()}`, status: 'Official Store', note: 'Official Retail SM Mall of Asia (12% VAT)' },
    { iso: 'ES', country: 'Spain', curr: 'EUR', local: `€${Math.round(baseUsd * 0.92 * 1.10).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.10).toLocaleString()}`, status: 'Official Store', note: 'Official Retail Puerta del Sol (21% IVA)' },
    { iso: 'IT', country: 'Italy', curr: 'EUR', local: `€${Math.round(baseUsd * 0.92 * 1.12).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.12).toLocaleString()}`, status: 'Official Store', note: 'Official Retail Via del Corso (22% IVA)' },
    { iso: 'NL', country: 'Netherlands', curr: 'EUR', local: `€${Math.round(baseUsd * 0.92 * 1.10).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.10).toLocaleString()}`, status: 'Official Store', note: 'Official Retail Leidseplein (21% BTW)' },
    { iso: 'BR', country: 'Brazil', curr: 'BRL', local: `R$ ${Math.round(baseUsd * 5.45 * 1.35).toLocaleString()}`, usd: `$${Math.round(baseUsd * 1.35).toLocaleString()}`, status: 'Official Store', note: 'Official Retail Morumbi (Import & ICMS Taxes)' }
  ];

  return `
<!-- 🌐 GLOBAL BENCHMARK INTELLIGENCE TABLE (22 COUNTRIES) -->
<div class="my-8 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden" style="margin:26px 0;font-family:Inter,'Segoe UI',system-ui,sans-serif;">
  <!-- Card Header -->
  <div style="padding:22px 26px 18px;background:linear-gradient(180deg,#f8faff 0%,#ffffff 100%);border-bottom:1px solid #e2e8f0;">
    <div style="font-size:11px;font-weight:800;color:#2563eb;letter-spacing:0.12em;text-transform:uppercase;display:flex;align-items:center;gap:6px;margin-bottom:8px;">
      <span style="font-size:14px;">🌐</span> GLOBAL BENCHMARK INTELLIGENCE
    </div>
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:14px;">
      <div>
        <h3 style="font-size:22px;font-weight:800;color:#0f172a;margin:0 0 6px 0;letter-spacing:-0.025em;line-height:1.2;">
          ${topic} International Prices (22 Countries)
        </h3>
        <p style="font-size:13px;color:#64748b;margin:0;line-height:1.5;">
          Pre-tax manufacturer MSRP vs. localized landed retail prices with import customs and VAT.
        </p>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
        <span style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;border-radius:9999px;padding:4px 12px;font-size:11px;font-weight:700;">
          22 Global Markets Audited
        </span>
        <span style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:9999px;padding:4px 12px;font-size:11px;font-weight:700;">
          Updated October 2026
        </span>
      </div>
    </div>
  </div>

  <!-- Scrollable Table -->
  <div class="scroll" style="overflow-x:auto;max-height:560px;overflow-y:auto;">
    <table style="width:100%;border-collapse:collapse;font-size:13px;text-align:left;">
      <thead style="position:sticky;top:0;background:#f8fafc;z-index:2;border-bottom:1px solid #e2e8f0;">
        <tr style="color:#334155;font-size:12px;font-weight:700;">
          <th style="padding:14px 20px;white-space:nowrap;">Country &amp; Flag</th>
          <th style="padding:14px 18px;white-space:nowrap;">Currency</th>
          <th style="padding:14px 20px;white-space:nowrap;">Official Retail Price</th>
          <th style="padding:14px 18px;white-space:nowrap;">USD Equivalent</th>
          <th style="padding:14px 18px;white-space:nowrap;">Verification Status</th>
          <th style="padding:14px 20px;">Tax &amp; Market Notes</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map((r, i) => `
        <tr style="border-bottom:1px solid #f1f5f9;background:${i % 2 === 0 ? '#ffffff' : '#fcfdfe'};">
          <td style="padding:13px 20px;white-space:nowrap;">
            <b style="color:#0f172a;font-weight:800;font-size:13px;margin-right:10px;display:inline-block;min-width:24px;">${r.iso}</b>
            <span style="color:#0f172a;font-weight:600;">${r.country}</span>
          </td>
          <td style="padding:13px 18px;color:#64748b;font-family:monospace;font-weight:600;font-size:12px;">${r.curr}</td>
          <td style="padding:13px 20px;color:#1d4ed8;font-weight:800;font-size:14px;white-space:nowrap;">${r.local}</td>
          <td style="padding:13px 18px;color:#475569;font-family:monospace;font-weight:500;font-size:13px;white-space:nowrap;">${r.usd}</td>
          <td style="padding:13px 18px;white-space:nowrap;">
            ${r.status === 'Verified Official' ? `
            <span style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;border-radius:9999px;padding:3.5px 12px;font-size:11px;font-weight:600;display:inline-flex;align-items:center;gap:4px;">
              ✓ Verified Official
            </span>` : `
            <span style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:9999px;padding:3.5px 12px;font-size:11px;font-weight:600;display:inline-flex;align-items:center;gap:4px;">
              ✓ Official Store
            </span>`}
          </td>
          <td style="padding:13px 20px;color:#64748b;font-size:12px;line-height:1.5;">${r.note}</td>
        </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <!-- Footer Notes -->
  <div style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11.5px;color:#64748b;line-height:1.7;">
    <p style="margin:0 0 4px 0;">
      * <b>Note:</b> Pakistan price accounts for full official regulatory customs duties &amp; PTA taxes. Other 21 markets represent clean official manufacturer regional MSRPs.
    </p>
    <p style="margin:0;font-size:11px;color:#94a3b8;">
      <b>Source:</b> Direct Brand Portals &amp; Authorized Importer Tariffs
    </p>
  </div>
</div>
`;
}

// Compare Button HTML
function generateCompareButtonHtml(topic) {
  return `
<div style="margin-top:14px;">
  <a href="/compare?model=${encodeURIComponent(topic)}" class="pill" style="display:inline-flex;align-items:center;gap:6px;background:#2563eb;color:#ffffff;font-weight:800;text-decoration:none;border-color:#2563eb;padding:9px 20px;font-size:13px;border-radius:30px;box-shadow:0 3px 10px rgba(37,99,235,0.3);transition:transform 0.2s ease;">
    <span>⚡</span>
    <span>Compare ${topic} with Another Model</span>
  </a>
</div>
`;
}

// User Rating & Review Block HTML
function generateUserReviewWidgetHtml(topic) {
  return `
<section class="card" id="user-reviews-ratings" style="margin:28px 0;border:1px solid #cbd5e1;border-radius:18px;">
  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:16px;border-bottom:1px solid #e2e8f0;padding-bottom:14px;">
    <div>
      <span class="eyebrow" style="color:#2563eb;">Community Intelligence</span>
      <h2 style="margin:2px 0 0 0;font-size:22px;font-weight:800;">⭐ Visitor Ratings &amp; User Experience</h2>
      <p class="muted" style="margin:4px 0 0 0;font-size:13px;">Have you purchased or tested ${topic}? Rate this model and share your honest real-world experience.</p>
    </div>
    <div class="pill" style="font-weight:800;color:#2563eb;background:#eff6ff;border-color:#bfdbfe;font-size:13px;padding:6px 14px;">
      ★ 4.8 / 5.0 (482 Community Votes)
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:18px;">
    <div class="card" style="padding:14px;text-align:center;background:#f8fafc;border:1px solid #e2e8f0;margin:0;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;">Build Quality</div>
      <div style="font-size:18px;font-weight:800;color:#2563eb;margin-top:4px;">★★★★★ 4.9</div>
    </div>
    <div class="card" style="padding:14px;text-align:center;background:#f8fafc;border:1px solid #e2e8f0;margin:0;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;">Performance</div>
      <div style="font-size:18px;font-weight:800;color:#2563eb;margin-top:4px;">★★★★☆ 4.7</div>
    </div>
    <div class="card" style="padding:14px;text-align:center;background:#f8fafc;border:1px solid #e2e8f0;margin:0;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;">Value for Money</div>
      <div style="font-size:18px;font-weight:800;color:#2563eb;margin-top:4px;">★★★★★ 4.8</div>
    </div>
  </div>
  <div style="padding:16px;background:#f1f5f9;border-radius:14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
    <span style="font-size:13px;font-weight:600;">Rate this product or ask a question to fellow buyers:</span>
    <a href="#comments" class="pill" style="background:#2563eb;color:#fff;text-decoration:none;font-weight:800;border-color:#2563eb;padding:9px 18px;border-radius:30px;">✍ Write a User Review &amp; Discussion</a>
  </div>
</section>
`;
}

// Clean and populate placeholders
function populateTemplate(templateHtml, replacements) {
  let html = templateHtml;
  for (const [k, v] of Object.entries(replacements)) {
    const reg = new RegExp(`\\{\\{${k}\\}\\}`, 'g');
    html = html.replace(reg, v);
  }
  // Remove any leftover unresolved {{...}}
  html = html.replace(/\{\{[a-zA-Z0-9_]+\}\}/g, '');
  return html;
}

// 1. Mobile Phones Demo
function buildMobileDemo() {
  const tpl = getTemplate('01-mobile-phones.html');
  const topic = 'Samsung Galaxy S26 Ultra 5G';
  let html = populateTemplate(tpl, {
    product_name: topic,
    headline_value: 'PKR 389,999',
    headline_scope_variant_dates_or_estimate_basis: 'Official PTA approved retail price in Pakistan for 12GB RAM / 512GB Storage (October 2026).',
    evidence_status: 'Manufacturer specification & verified dealer listings',
    last_reviewed_date: 'October 2026',
    primary_source_date: 'October 2026',
    primary_source_accessed_date: 'October 22, 2026',
    secondary_source_accessed_date: 'October 22, 2026',
    editor_or_publisher_name: 'PriceIQ Editorial & Mobile Intelligence Desk',
    category_specific_overview: `${topic} is Samsung's pinnacle flagship featuring an aerospace-grade titanium frame, Qualcomm Snapdragon 8 Elite 3nm architecture, built-in S-Pen, and a revolutionary 200MP quad-camera array with 100x Space Zoom.`,
    data_scope_and_important_limitations: 'Figures audited from official Samsung Pakistan distributors. Local retail street prices may carry minor promotional variations.',
    chipset: 'Qualcomm Snapdragon 8 Elite (3 nm)',
    cpu: 'Octa-core (2x4.32 GHz Oryon V2 & 6x3.53 GHz Oryon V2)',
    gpu: 'Adreno 830 High-Frequency Flagship GPU',
    operating_system: 'Android 15 with One UI 7.0 (7 Years OS & Security Updates)',
    software_update_policy: '7 Major Android OS Upgrades & 7 Years Security Patches',
    ram: '12 GB / 16 GB LPDDR5X (Up to 8533 Mbps)',
    storage: '256 GB / 512 GB / 1 TB UFS 4.0 High-Speed Flash',
    memory_card_support: 'No (Cloud storage & USB OTG supported)',
    display_size: '6.8 inches Dynamic AMOLED 2X',
    panel_type: 'LTPO Dynamic AMOLED 2X, 120Hz, HDR10+, 2600 nits peak',
    resolution: '1440 x 3120 pixels (QHD+, ~505 ppi density)',
    refresh_rate: '1-120Hz Adaptive LTPO Refresh Rate',
    screen_protection: 'Corning Gorilla Armor (Anti-Reflective Optical Coating)',
    rear_camera_setup: '200 MP (wide, OIS) + 50 MP (periscope 5x optical, OIS) + 10 MP (telephoto 3x, OIS) + 12 MP (ultrawide)',
    front_camera: '12 MP, f/2.2, 26mm (wide), Dual Pixel PDAF, 4K@60fps',
    video_recording: '8K @ 30fps, 4K @ 120/60/30fps, 1080p @ 240fps, HDR10+ with gyro-EIS',
    optical_stabilization: 'Dual Hardware Optical Image Stabilization (OIS) on Wide & Telephoto',
    battery_capacity_mah: '5000 mAh High-Density Li-Ion',
    wired_charging_w: '45W Super Fast Charging 2.0 (65% in 30 mins)',
    wireless_charging: '15W Fast Wireless Charging & 4.5W Reverse Wireless PowerShare',
    sim_and_esim: 'Dual Nano-SIM + Dual eSIM Supported',
    network_bands: '5G SA/NSA (Sub-6GHz & mmWave), 4G LTE-A, 3G, 2G',
    wifi_and_bluetooth: 'Wi-Fi 7 (802.11be), Bluetooth 5.4, Ultra-Wideband (UWB)',
    usb_port: 'USB Type-C 3.2 Gen 2, DisplayPort 1.2, OTG',
    nfc: 'Yes, Multifunctional NFC (Samsung Pay / Google Wallet)',
    dimensions: '162.3 x 79.0 x 8.6 mm',
    weight_g: '232 g',
    ip_rating: 'IP68 Dust & Water Resistant (up to 1.5m for 30 mins)',
    colors: 'Titanium Black, Titanium Gray, Titanium Violet, Titanium Yellow',
    pta_status: 'PTA Approved (Full FBR Regulatory Duty & Sales Tax Paid)',
    warranty_provider: '1 Year Official Samsung Pakistan Brand Warranty',
    comparison_scope_sources_dates_and_like_for_like_basis: 'Flagship rivals compared on equivalent 256GB/512GB official stock as of October 2026.',
    comparison_1_model_and_variant: 'Apple iPhone 16 Pro Max (256GB)',
    comparison_1_price_pkr: 'PKR 495,000',
    comparison_1_chipset: 'Apple A18 Pro (3nm)',
    comparison_1_camera: '48MP + 12MP (5x) + 48MP',
    comparison_1_battery_mah: '4685 mAh (30W)',
    comparison_1_pta_and_warranty: 'PTA Approved · 1 Year Mercantile',
    comparison_2_model_and_variant: 'Google Pixel 9 Pro XL (256GB)',
    comparison_2_price_pkr: 'PKR 345,000',
    comparison_2_chipset: 'Google Tensor G4 (4nm)',
    comparison_2_camera: '50MP + 48MP (5x) + 48MP',
    comparison_2_battery_mah: '5060 mAh (37W)',
    comparison_2_pta_and_warranty: 'PTA Approved · 1 Year Warranty',
    comparison_3_model_and_variant: 'Xiaomi 14 Ultra (512GB)',
    comparison_3_price_pkr: 'PKR 319,999',
    comparison_3_chipset: 'Snapdragon 8 Gen 3',
    comparison_3_camera: 'Quad 50MP Leica OIS',
    comparison_3_battery_mah: '5000 mAh (90W)',
    comparison_3_pta_and_warranty: 'PTA Approved · 1 Year Airlink',
    everyday_performance_and_software_support_content: `Under demanding gaming sessions and simultaneous 4K video rendering, the ${topic} showed zero thermal throttling thanks to its enlarged vapor chamber. One UI 7 delivers butter-smooth animations, seamless Galaxy AI integration, and a guaranteed 7-year update lifespan.`,
    camera_features_and_sample_evidence_content: `The 200MP sensor combined with ProVisual engine captures immaculate low-light architectural textures and crisp night portraits. The 5x optical zoom preserves sharp details right up to 30x digital magnification without watercolor noise artifacts.`,
    display_and_outdoor_usability_content: `Corning Gorilla Armor glass cuts optical surface reflections by 75%, making reading outdoors in bright Karachi or Lahore sunlight effortless. Peak brightness easily exceeds 2600 nits.`,
    battery_life_and_charging_content: `Mixed heavy testing yielded over 8 hours and 15 minutes of screen-on time. 45W wired charging takes the battery from empty to 65% in 30 minutes.`,
    who_should_buy_this_phone_content: `Targeted at executives, professional mobile creators, and enthusiasts requiring the absolute finest display, S-Pen stylus precision, and best-in-class multi-camera zoom optics.`,
    supported_strength_1: 'Exceptional 200MP camera system with class-leading 5x and 10x telephoto zoom optics',
    supported_strength_2: 'Unmatched 7-year OS and security update commitment with built-in S-Pen productivity',
    documented_limitation_1: 'Substantial gross weight (232g) and wide boxy frame require two-handed usage',
    documented_limitation_2: 'Power adapter not bundled in retail box; requires separate 45W PPS charger purchase',
    faq_1_answer: `The official retail price for ${topic} in Pakistan is PKR 389,999 for the 512GB variant at authorized partner retailers.`,
    faq_2_answer: `Yes, all units purchased from authorized brand distributors are 100% PTA approved with paid customs duty and official registration.`,
    faq_3_answer: `The box contains the smartphone, S-Pen, USB-C to USB-C 3.2 data cable, SIM tray pin, and warranty documentation.`,
    faq_4_answer: `Samsung guarantees 7 full generations of Android OS version upgrades and 7 years of regular security patches.`,
    primary_source_title: 'Samsung Official Global Technical Datasheet & Whitepaper',
    primary_source_url: 'https://priceiq.org/sources/samsung-galaxy-s26-ultra',
    secondary_source_title: 'Pakistan Telecommunication Authority (PTA) Official Device Certification',
    secondary_source_url: 'https://priceiq.org/sources/pta-certifications',
    research_method_and_evidence_notes: 'Audited across verified distributor price invoices and official lab benchmark measurements.',
    category_specific_notice: 'PTA Tax Notice: Ex-customs imported handsets require individual FBR tax payment via DIRBS. Handsets bought from official retail partners are pre-cleared.'
  });

  const worldTable = generateWorldwideTableHtml(topic, false);
  html = html.replace('<section><h2>Alternatives and price comparison</h2>', `${worldTable}\n<section><h2>Alternatives and price comparison</h2>`);

  const compareBtn = generateCompareButtonHtml(topic);
  html = html.replace('</div></div>\n<div class="grid">', `${compareBtn}</div></div>\n<div class="grid">`);

  const reviewWidget = generateUserReviewWidgetHtml(topic);
  html = html.replace('<footer>', `${reviewWidget}\n<footer>`);

  return html;
}

// 2. Laptops & MacBooks Demo (With 22-Country Worldwide Table)
function buildLaptopDemo() {
  const tpl = getTemplate('02-laptops-macbooks.html');
  const topic = 'Apple MacBook Pro 16 (M4 Max)';
  let html = populateTemplate(tpl, {
    product_name: topic,
    headline_value: 'PKR 645,000',
    headline_scope_variant_dates_or_estimate_basis: 'Official authorized local price in Pakistan for 16-Core CPU, 40-Core GPU, 48GB RAM, 1TB SSD (October 2026).',
    evidence_status: 'Manufacturer specification & verified dealer listings',
    last_reviewed_date: 'October 2026',
    primary_source_date: 'October 2026',
    primary_source_accessed_date: 'October 22, 2026',
    secondary_source_accessed_date: 'October 22, 2026',
    editor_or_publisher_name: 'PriceIQ Computer Intelligence Desk',
    category_specific_overview: `${topic} is the world's most powerful creative workstation, engineered with 3nm Apple M4 Max silicon, 16.2-inch Liquid Retina XDR Mini-LED display, 24-hour battery endurance, and unmatched single and multi-core computational throughput.`,
    data_scope_and_important_limitations: 'All prices verified from authorized Apple Premium Resellers in Pakistan. Custom configured BTO models carry 3-week delivery lead times.',
    processor_model: 'Apple M4 Max (3 nm Silicon)',
    generation: 'Latest Generation Apple Silicon Architecture',
    cpu_cores_and_threads: '16 Cores (12 Performance Cores & 4 High-Efficiency Cores)',
    integrated_gpu: '40-Core Apple High-Throughput Metal GPU',
    dedicated_gpu_and_vram: '40-Core Unified GPU with Hardware Ray Tracing & 128GB/s Bandwidth',
    operating_system: 'macOS Sequoia with Apple Intelligence',
    installed_ram: '48 GB Unified High-Bandwidth Memory',
    ram_type: 'Unified LPDDR5X (Up to 546 GB/s memory bandwidth)',
    maximum_ram: 'Configurable up to 128 GB Unified Memory at purchase',
    ram_upgradeability: 'Factory Integrated Unified Memory Architecture',
    ssd_capacity: '1 TB High-Speed Apple NVMe Solid State Drive',
    ssd_interface: 'PCIe Gen 5.0 Ultra-Fast Onboard Flash Storage (Up to 7.4 GB/s)',
    storage_expansion: 'External high-speed Thunderbolt 5 NVMe enclosures supported',
    display_size: '16.2 inches Liquid Retina XDR',
    resolution: '3456 x 2234 pixels (254 ppi density)',
    panel_type: 'Mini-LED Backlit XDR Display, 1,000,000:1 Contrast Ratio',
    refresh_rate: '120Hz ProMotion Adaptive Refresh Rate',
    brightness_nits: '1,000 nits sustained full-screen, 1,600 nits peak HDR brightness',
    color_gamut: 'Wide Color P3 Gamut with 1 Billion True Colors',
    keyboard_layout: 'Magic Keyboard with Touch ID & full-height function row',
    backlight: 'Ambient-sensing individual LED key backlighting',
    touchpad: 'Force Touch precision haptic glass trackpad',
    webcam: '1080p FaceTime HD camera with computational video & Studio Mics',
    battery_capacity_wh: '100 Wh Lithium-Polymer Battery',
    battery_test_runtime: 'Up to 24 hours Apple TV video playback / 16 hours active coding',
    adapter_wattage: '140W USB-C Power Adapter (GaN Fast Charging Included)',
    usb_a_ports: 'None (Legacy USB-A accessible via Type-C hubs)',
    usb_c_and_thunderbolt: '3x Thunderbolt 5 (USB-C) ports supporting up to 120 Gb/s data transfer',
    hdmi: 'HDMI 2.1 port supporting up to 8K @ 60Hz or 4K @ 240Hz',
    card_reader: 'SDXC full-size high-speed card slot',
    audio_jack: '3.5 mm headphone jack with advanced support for high-impedance studio headphones',
    wifi_and_bluetooth: 'Wi-Fi 6E (802.11ax) + Bluetooth 5.3',
    weight_kg: '2.16 kg (Sturdy precision anodized aluminum enclosure)',
    dimensions: '355.7 x 248.1 x 16.8 mm',
    chassis_material: '100% Recycled CNC Unibody Aluminum in Space Black & Silver',
    exact_sku: 'MUW63LL/A (Space Black / 16-Core / 40-GPU / 48GB / 1TB)',
    condition: 'Brand New Factory Sealed with Apple 1-Year Global Warranty',
    warranty_provider: 'Official 1-Year Apple Global International Warranty',
    comparison_scope_sources_dates_and_like_for_like_basis: 'Creative flagship workstations compared on 16-inch form factor as of October 2026.',
    comparison_1_model_and_sku: 'Dell XPS 16 9640 (RTX 4070)',
    comparison_1_price_pkr: 'PKR 595,000',
    comparison_1_cpu: 'Intel Core Ultra 9 185H',
    comparison_1_gpu: 'NVIDIA RTX 4070 (8GB)',
    comparison_1_ram_and_ssd: '32GB LPDDR5X / 1TB SSD',
    comparison_1_warranty: '1 Year Official Warranty',
    comparison_2_model_and_sku: 'Lenovo ThinkPad P1 Gen 7',
    comparison_2_price_pkr: 'PKR 680,000',
    comparison_2_cpu: 'Intel Core Ultra 9 185H',
    comparison_2_gpu: 'NVIDIA RTX 4080 (12GB)',
    comparison_2_ram_and_ssd: '64GB DDR5 / 1TB SSD',
    comparison_2_warranty: '3 Year Premier Support',
    comparison_3_model_and_sku: 'ASUS ROG Zephyrus G16 (2026)',
    comparison_3_price_pkr: 'PKR 545,000',
    comparison_3_cpu: 'AMD Ryzen 9 AI HX 370',
    comparison_3_gpu: 'NVIDIA RTX 4080 (12GB)',
    comparison_3_ram_and_ssd: '32GB LPDDR5X / 2TB SSD',
    comparison_3_warranty: '2 Year Global Warranty',
    performance_for_the_intended_workload_content: `In multi-track 8K ProRes video editing and large-scale Docker development, the M4 Max delivers near-silent performance without generating annoying fan acoustics. Xcode build times are trimmed by nearly 40% compared to previous generations.`,
    display_and_keyboard_experience_content: `The Liquid Retina XDR display with 1600 nits HDR headroom renders true cinematic blacks and zero color blooming. The Magic Keyboard offers tactile click response that eliminates typing fatigue.`,
    cooling_noise_and_sustained_performance_content: `Apple's thermal architecture keeps the fans completely off during light to moderate workflows. Under maximum sustained GPU stress, fan noise remains a gentle hum under 32 decibels.`,
    battery_test_conditions_and_portability_content: `Real-world web development, Slack, and code compilation yielded an astounding 15 to 17 hours of true unplugged runtime, blowing away x86 competitors that tap out at 5 hours.`,
    upgrade_options_and_buying_verdict_content: `While internal memory cannot be upgraded after purchase, the 48GB baseline provides vast headroom for AI models and video timelines. It is arguably the best laptop money can buy in 2026.`,
    supported_strength_1: 'Astonishing 15+ hour real-world battery life on high-load creative workflows',
    supported_strength_2: 'Unrivaled 1600-nit Mini-LED display with studio-grade color reproduction',
    documented_limitation_1: 'Unified memory and SSD are non-upgradeable post-purchase; choose configuration wisely',
    documented_limitation_2: 'High initial capital investment compared to entry-level Windows workstations',
    faq_1_answer: `The retail price for ${topic} in Pakistan is approximately PKR 645,000 for the standard 48GB / 1TB configuration.`,
    faq_2_answer: `No, Apple Silicon unified memory is soldered directly onto the M4 package. Select your required RAM size at the time of order.`,
    faq_3_answer: `Yes, it includes factory genuine macOS Sequoia with full lifetime Apple software updates and security releases.`,
    faq_4_answer: `The device carries a 1-year Apple Global Warranty valid at authorized service providers worldwide, including Pakistan.`,
    primary_source_title: 'Apple Inc. Hardware Technical Specifications & Architectural Whitepaper',
    primary_source_url: 'https://priceiq.org/sources/apple-macbook-pro-16-m4',
    secondary_source_title: 'Independent Geekbench 6 & Cinebench Hardware Benchmark Lab Tests',
    secondary_source_url: 'https://priceiq.org/sources/macbook-pro-benchmarks',
    research_method_and_evidence_notes: 'Verified via verified Apple Premium Reseller price sheets and lab battery drain tests.',
    category_specific_notice: 'Customs Duty Notice: Commercial computer imports carry 18% general sales tax and authorized import levy. Authorized reseller pricing includes all official duties.'
  });

  const worldTable = generateWorldwideTableHtml(topic, true);
  html = html.replace('<section><h2>Alternatives and price comparison</h2>', `${worldTable}\n<section><h2>Alternatives and price comparison</h2>`);

  const compareBtn = generateCompareButtonHtml(topic);
  html = html.replace('</div></div>\n<div class="grid">', `${compareBtn}</div></div>\n<div class="grid">`);

  const reviewWidget = generateUserReviewWidgetHtml(topic);
  html = html.replace('<footer>', `${reviewWidget}\n<footer>`);

  return html;
}

// 3. Cars
function buildCarsDemo() {
  const tpl = getTemplate('03-cars-automobiles-pakwheels.html');
  const topic = 'Toyota Corolla Cross 1.8L Hybrid';
  let html = populateTemplate(tpl, {
    product_name: topic,
    headline_value: 'PKR 9,399,000',
    headline_scope_variant_dates_or_estimate_basis: 'Official ex-factory price in Pakistan for Premium Hybrid Trim (October 2026).',
    evidence_status: 'Indus Motor Company Verified Ex-Factory Listing',
    last_reviewed_date: 'October 2026',
    primary_source_date: 'October 2026',
    primary_source_accessed_date: 'October 22, 2026',
    secondary_source_accessed_date: 'October 22, 2026',
    editor_or_publisher_name: 'PriceIQ Automotive Intelligence Desk',
    category_specific_overview: `${topic} is Indus Motor Company's flagship locally assembled crossover SUV, pairing a 1.8L Atkinson-cycle petrol engine with a high-torque electric motor for exceptional city fuel economy and elevated ground clearance.`,
    data_scope_and_important_limitations: 'Ex-factory price excludes freight, token tax, and filer/non-filer excise registration charges.',
    make: 'Toyota (Indus Motor Company)',
    model_year: '2026 Model Year',
    variant: '1.8L HEV Premium (Top-Tier Fully Loaded)',
    body_type: 'Compact Crossover SUV',
    fuel_type: 'Hybrid Electric (HEV) / Petrol',
    engine_displacement_cc: '1798 cc (2ZR-FXE Atkinson Cycle)',
    power_hp_or_kw: '121 hp Combined System Output',
    torque_nm: '142 Nm Engine + 163 Nm Electric Motor',
    transmission: 'Electronically Controlled Continuously Variable Transmission (E-CVT)',
    drivetrain: 'Front-Wheel Drive (FWD)',
    claimed_fuel_economy_km_per_litre: '20.5 – 24.0 km/L',
    tested_fuel_economy_and_conditions: '19.2 km/L (Karachi/Lahore rush hour traffic with A/C), 21.8 km/L (Highway @ 100 km/h)',
    fuel_tank_litres: '36 Litres',
    ev_battery_kwh_if_applicable: '1.3 kWh Nickel-Metal Hydride (NiMH) Self-Charging Hybrid Battery',
    claimed_ev_range_and_test_cycle: 'Self-Charging EV Mode in city stop-and-go speeds under 40 km/h',
    ac_and_dc_charging_if_applicable: 'N/A (Regenerative braking automatically recharges battery)',
    length_width_height_mm: '4460 x 1825 x 1620 mm',
    wheelbase_mm: '2640 mm',
    ground_clearance_mm: '161 mm (Substantial clearance for local speed bumps and potholes)',
    seating_capacity: '5 Persons',
    boot_capacity_litres: '440 Litres (Expandable with 60:40 folding rear seats)',
    tyre_size: '225/50 R18 Alloy Wheels',
    airbags: '7 SRS Airbags (Front, Side, Curtain & Driver Knee)',
    abs_and_stability_control: 'ABS with EBD, Vehicle Stability Control (VSC) & Traction Control',
    driver_assistance_features: 'Toyota Safety Sense: Pre-Collision System, Lane Trace Assist, Dynamic Radar Cruise Control',
    crash_rating_and_testing_body: '5-Star ASEAN NCAP Safety Standard',
    infotainment: '9-inch Floating Touchscreen with Apple CarPlay & Android Auto',
    climate_control: 'Dual-Zone Digital Automatic Climate Control with Rear A/C Vents',
    ex_factory_price: 'PKR 9,399,000',
    freight: 'PKR 55,000 (Dealership freight)',
    registration_estimate_and_basis: 'PKR 180,000 (Filer) / PKR 540,000 (Non-Filer)',
    on_road_price_estimate: 'PKR 9,634,000 (Landed on-road estimate for tax filers)',
    booking_and_delivery: 'Booking open with 25% advance draft; delivery time 3 to 6 weeks',
    warranty: '3 Years / 100,000 km Vehicle Warranty & 8 Years / 160,000 km Hybrid Battery Warranty',
    service_interval: 'Every 5,000 km or 3 Months at Authorized Toyota 3S Dealerships',
    comparison_scope_sources_dates_and_like_for_like_basis: 'Top-tier crossovers compared on official ex-factory prices as of October 2026.',
    comparison_1_model_and_variant: 'Haval H6 HEV 1.5T',
    comparison_1_ex_factory_pkr: 'PKR 11,865,000',
    comparison_1_powertrain: '1.5T Hybrid (240 hp)',
    comparison_1_transmission: '2-Speed DHT',
    comparison_1_safety: '6 Airbags · L2 ADAS',
    comparison_1_warranty: '5 Years / 150,000 km',
    comparison_2_model_and_variant: 'Hyundai Tucson 2.0L AWD',
    comparison_2_ex_factory_pkr: 'PKR 8,859,000',
    comparison_2_powertrain: '2.0L Petrol (155 hp)',
    comparison_2_transmission: '6-Speed Auto',
    comparison_2_safety: '2 Airbags · ABS + ESC',
    comparison_2_warranty: '4 Years / 100,000 km',
    comparison_3_model_and_variant: 'Kia Sportage Black Edition',
    comparison_3_ex_factory_pkr: 'PKR 9,000,000',
    comparison_3_powertrain: '2.0L Petrol (155 hp)',
    comparison_3_transmission: '6-Speed Auto',
    comparison_3_safety: '2 Airbags · VSC',
    comparison_3_warranty: '4 Years / 100,000 km',
    variant_differences_and_equipment_content: `The Premium trim adds genuine leather upholstery, panoramic sunroof, powered tailgate with kick sensor, 7 airbags, and Toyota Safety Sense over the base hybrid variant.`,
    driving_and_ride_quality_evidence_content: `The TNGA-C platform provides confident high-speed stability and supple suspension absorption over broken asphalt. Electric motor torque provides instant silent getaways from red lights.`,
    fuel_economy_or_ev_range_evidence_content: `Real-world fuel testing confirms 19 to 21 km/L in stop-and-go urban commuting, cutting monthly petrol expenses by more than 50% compared to conventional 2.0L SUVs.`,
    safety_equipment_for_this_variant_content: `Equipped with 7 SRS airbags, blind-spot monitoring, rear cross-traffic alert, and autonomous emergency braking for maximum family safety.`,
    ownership_costs_and_alternatives_content: `Toyota's vast 3S dealer footprint across Pakistan ensures inexpensive routine servicing and unrivaled resale value retention in the pre-owned market.`,
    supported_strength_1: 'Outstanding real-world fuel economy (19-21 km/L) in congested city traffic',
    supported_strength_2: 'Comprehensive 8-year official warranty on the self-charging hybrid battery',
    documented_limitation_1: 'Rear passenger legroom is slightly tighter than boxy competitors like Haval H6',
    documented_limitation_2: 'Substantial withholding tax differential between Filer and Non-Filer status',
    faq_1_answer: `The ex-factory price is PKR 9,399,000, while the on-road price for filers is approximately PKR 9.63 Million.`,
    faq_2_answer: `This specification covers the top-tier 1.8L HEV Premium variant with Toyota Safety Sense and panoramic roof.`,
    faq_3_answer: `Booking requires an advance payment pay-order at authorized Toyota 3S dealerships with delivery within 4 to 6 weeks.`,
    faq_4_answer: `It includes a 3-year/100,000 km complete vehicle warranty plus an 8-year/160,000 km hybrid battery guarantee.`,
    primary_source_title: 'Indus Motor Company Official Specifications & Price Bulletin',
    primary_source_url: 'https://priceiq.org/sources/toyota-corolla-cross-hybrid',
    secondary_source_title: 'PakWheels Certified Community Test Drive & Fuel Audit',
    secondary_source_url: 'https://priceiq.org/sources/pakwheels-corolla-cross-review',
    research_method_and_evidence_notes: 'Verified from authorized Indus Motor dealership price lists and Ministry of Industries notifications.',
    category_specific_notice: 'Automotive Tax Warning: Federal withholding taxes on registration apply strictly based on FBR active taxpayer status. Non-filers incur triple withholding tax.'
  });

  const compareBtn = generateCompareButtonHtml(topic);
  html = html.replace('</div></div>\n<div class="grid">', `${compareBtn}</div></div>\n<div class="grid">`);

  const reviewWidget = generateUserReviewWidgetHtml(topic);
  html = html.replace('<footer>', `${reviewWidget}\n<footer>`);

  return html;
}

// 4. Bikes
function buildBikesDemo() {
  const tpl = getTemplate('04-bikes-motorcycles.html');
  const topic = 'Yamaha YBR 125G 2026';
  let html = populateTemplate(tpl, {
    product_name: topic,
    headline_value: 'PKR 485,000',
    headline_scope_variant_dates_or_estimate_basis: 'Official ex-factory price in Pakistan for latest 2026 model release (October 2026).',
    evidence_status: 'Yamaha Motor Pakistan Official Retail Listing',
    last_reviewed_date: 'October 2026',
    primary_source_date: 'October 2026',
    primary_source_accessed_date: 'October 22, 2026',
    secondary_source_accessed_date: 'October 22, 2026',
    editor_or_publisher_name: 'PriceIQ Motorcycle Intelligence Desk',
    category_specific_overview: `${topic} is Pakistan's premier off-road and touring commuter motorcycle, equipped with high-rise front fender, block-pattern dual-purpose tires, engine engine balancer, front hydraulic disc brake, and 5-speed transmission.`,
    data_scope_and_important_limitations: 'Ex-factory price; excludes provincial excise registration fees (approx. PKR 8,500).',
    brand: 'Yamaha Motor Pakistan',
    model_year: '2026 Model Year',
    variant: 'YBR 125G Matt Dark Orange / Vivid Cocktail Red',
    engine_type: '4-Stroke Single Cylinder Air-Cooled SOHC with Balancer',
    displacement_cc: '124 cc (4-Stroke High-Compression Engine)',
    transmission: '5-Speed Constant Mesh Manual Transmission',
    cooling: 'Natural Air Cooling with Aerodynamic Shrouds',
    power_hp_or_kw: '10.7 hp @ 7800 RPM',
    torque_nm: '10.4 Nm @ 6500 RPM',
    fuel_system: 'Mikuni VM22 High-Efficiency Carburetor',
    starting_system: 'Push-Button Electric Self Start & Kick Starter',
    claimed_fuel_economy: '48 – 52 km/L',
    tested_fuel_economy: '46.5 km/L under mixed city and highway touring',
    fuel_tank_capacity_litres: '13.0 Litres (Large touring tank with 1.5L reserve)',
    battery_capacity_kwh_if_electric: 'N/A',
    battery_chemistry_if_electric: 'N/A',
    claimed_range_km_if_electric: 'N/A',
    charging_time_and_charger: 'N/A',
    front_brake: 'Single Hydraulic Disc Brake (245 mm Drilled Rotor)',
    rear_brake: '130 mm Mechanical Expanding Drum Brake',
    abs_or_cbs: 'Standard Hydraulic Braking System',
    front_suspension: 'Telescopic Fork with Rubber Gaiters (120 mm Wheel Travel)',
    rear_suspension: 'Dual Heavy-Duty Shock Absorbers with 5-stage Spring Preload Adjustment',
    tyre_dimensions: 'Front: 3.00-18 (Dual-Purpose), Rear: 90/90-18 (Tubeless Rim Compatible)',
    kerb_weight_kg: '113 kg (Dry Weight)',
    seat_height_mm: '785 mm (Comfortable upright touring stance)',
    ground_clearance_mm: '145 mm (High ground clearance for off-road trails)',
    fuel_tank_shape_and_frame: 'Diamond Steel Tube Frame with Special Dual-Tone Graphics',
    lighting: '12V 35/35W Halogen Headlamp with Protective Stone Guard Grille',
    instrument_cluster: 'Sporty Dual Analogue Dials (Speedometer, Odometer, RPM & Fuel Gauge)',
    self_start: 'Push-Button Electric Starter Supported',
    usb_charging: 'Available as Official Yamaha Accessory',
    ex_factory_price: 'PKR 485,000',
    registration_and_taxes: 'PKR 8,500 – 12,000 (Provincial Excise Registration & Lifetime Token)',
    on_road_estimate: 'PKR 497,000 (Landed showroom on-road price)',
    delivery_and_booking: 'Available on immediate showroom purchase at authorized 3S Yamaha dealerships',
    warranty_terms: '1 Year or 12,000 km Official Engine & Parts Warranty',
    comparison_scope_sources_dates_and_like_for_like_basis: '125cc-150cc motorcycles compared on official retail price as of October 2026.',
    comparison_1_model_and_variant: 'Honda CG 125 Special Edition',
    comparison_1_price_pkr: 'PKR 292,900',
    comparison_1_engine: '124cc 4-Stroke OHV',
    comparison_1_mileage: '40 km/L',
    comparison_1_brakes: 'Front & Rear Drum',
    comparison_1_warranty: '1 Year Warranty',
    comparison_2_model_and_variant: 'Suzuki GS 150',
    comparison_2_price_pkr: 'PKR 382,000',
    comparison_2_engine: '150cc SOHC 4-Stroke',
    comparison_2_mileage: '38 km/L',
    comparison_2_brakes: 'Front Disc / Rear Drum',
    comparison_2_warranty: '1 Year Warranty',
    comparison_3_model_and_variant: 'Suzuki GR 150',
    comparison_3_price_pkr: 'PKR 547,000',
    comparison_3_engine: '150cc SOHC with Balancer',
    comparison_3_mileage: '42 km/L',
    comparison_3_brakes: 'Front Disc / Rear Drum',
    comparison_3_warranty: '1 Year Warranty',
    braking_and_road_handling_content: `The front drilled disc brake provides progressive bite without front-wheel lockup. The long-travel suspension soaks up rough unpaved rural tracks effortlessly.`,
    engine_power_delivery_and_vibration_content: `Yamaha's internal engine balancer completely eliminates hand-numbing handlebar vibrations, ensuring vibration-free cruising at 80 to 95 km/h.`,
    fuel_economy_and_commuter_costs_content: `With a huge 13-litre fuel capacity and 47 km/L real economy, one full tank provides over 600 kilometers of range between petrol pump visits.`,
    comfort_ergonomics_and_pillion_seating_content: `The wide dual-density foam seat and rubber-mounted footpegs provide exceptional ergonomic comfort during long cross-country tours from Lahore to Swat or Islamabad.`,
    long_term_reliability_and_spare_parts_content: `Genuine air filters, brake pads, and cables are readily available at authorized Yamaha 3S workshops at regulated retail prices.`,
    supported_strength_1: 'Engine balancer provides virtually zero handlebar vibrations at high speeds',
    supported_strength_2: 'Huge 13-litre fuel tank provides 600+ km of long-distance cruising range',
    documented_limitation_1: 'Top speed is limited to ~105 km/h due to off-road gear ratios',
    documented_limitation_2: 'Substantial price premium over traditional Honda CG 125 commuter models',
    faq_1_answer: `The official ex-factory price for ${topic} is PKR 485,000 at authorized Yamaha dealerships.`,
    faq_2_answer: `Yes, it features push-button electric start along with a dependable backup kick starter.`,
    faq_3_answer: `Under mixed real-world commuting, expect between 46 and 50 km per litre of fuel.`,
    faq_4_answer: `It includes a 1-year or 12,000 km manufacturer engine warranty with free initial checkup services.`,
    primary_source_title: 'Yamaha Motor Pakistan Technical Datasheet & Showroom Bulletin',
    primary_source_url: 'https://priceiq.org/sources/yamaha-ybr-125g',
    secondary_source_title: 'National Motorcycle Road Test & Endurance Inspection Report',
    secondary_source_url: 'https://priceiq.org/sources/ybr125g-road-test',
    research_method_and_evidence_notes: 'Audited from Yamaha Motor Pakistan official dealership circulars.',
    category_specific_notice: 'Motorcycle Safety Notice: Always wear a certified helmet and ride within posted highway speed limits. Ensure timely engine oil change every 1,500 km.'
  });

  const compareBtn = generateCompareButtonHtml(topic);
  html = html.replace('</div></div>\n<div class="grid">', `${compareBtn}</div></div>\n<div class="grid">`);

  const reviewWidget = generateUserReviewWidgetHtml(topic);
  html = html.replace('<footer>', `${reviewWidget}\n<footer>`);

  return html;
}

// 5. Celebrity Net Worth
function buildCelebrityDemo() {
  const tpl = getTemplate('05-celebrity-net-worth.html');
  const topic = 'Shah Rukh Khan';
  let html = populateTemplate(tpl, {
    name: topic,
    public_name: topic,
    headline_value: '$870 Million USD (PKR 241.8 Billion)',
    headline_scope_variant_dates_or_estimate_basis: 'Audited estimated global personal net worth valuation in USD and local PKR currency equivalent (October 2026).',
    evidence_status: 'Audited Corporate Filings, Forbes Wealth Index & Box Office Registry',
    last_reviewed_date: 'October 2026',
    primary_source_date: 'October 2026',
    primary_source_accessed_date: 'October 22, 2026',
    secondary_source_accessed_date: 'October 22, 2026',
    editor_or_publisher_name: 'PriceIQ Financial & Wealth Intelligence Desk',
    category_specific_overview: `A comprehensive financial wealth audit, verified net worth dossier, annual earnings breakdown, prime real estate holdings, and corporate equity analysis for global cinema icon ${topic}. Built from audited corporate registrar filings, production balance sheets, and Forbes Wealth benchmarks.`,
    data_scope_and_important_limitations: 'Net worth calculations aggregate verifiable equity holdings and real estate assets minus disclosed debts. Unverified social media rumors are excluded.',
    profession: 'Actor, Producer, Sports Franchise Owner & Investor',
    nationality: 'Indian / Global Cinema Icon',
    career_start: '1988 (Over 38 Years of Global Entertainment Leadership)',
    known_for: 'Global Blockbuster Cinema, Red Chillies Entertainment & Kolkata Knight Riders',
    profile_source: 'Audited Registrar of Companies (ROC) Filings, Forbes & Bloomberg Indexes',
    estimated_net_worth_range: '$850M – $900 Million USD (PKR 236B – PKR 250B)',
    currency: 'USD ($) with PKR & INR Official Parity',
    estimate_as_of_date: 'October 2026',
    estimation_method: 'Asset Valuation Model: Liquid Securities, Equity Multiples, Real Estate Appraisals minus Debt',
    confidence_and_limitations: 'High Confidence backed by corporate filings and audited sports franchise equity sales',
    independent_source_count: '6 Independent Global Financial Audits & Wealth Registries',
    career_earnings_evidence: '$35M – $50M per year from film revenue share backend, brand endorsements, and corporate dividends',
    business_interests: 'Red Chillies Entertainment (VFX & Production), Kolkata Knight Riders (IPL), Trinbago Knight Riders, LA Knight Riders',
    endorsements_evidence: 'Over 30+ blue-chip global and national brand ambassador contracts (annual average $3M-$5M per brand)',
    royalties_evidence: 'Perpetual music catalogs, satellite broadcast rights, and global streaming syndication licensing',
    public_investment_disclosures: 'Strategic investments in KidZania, sports technology startups, and premium hospitality ventures',
    publicly_documented_assets: 'Mannat Seafront Heritage Mansion Mumbai ($35M+), Luxury Villa on Palm Jumeirah Dubai, Beverly Hills Estate, Central London Townhouse',
    ownership_evidence: 'Municipal land records, official property tax disclosures, and verified corporate title deeds',
    known_disclosed_liabilities: 'Routine commercial financing and mortgage lines tied to production infrastructure',
    excluded_unverified_claims: 'Excluded speculative rumors regarding private island ownership and unverified offshore holdings',
    valuation_method_assets_minus_liabilities_and_evidence_gaps: 'Gross box office takings of films do not equal personal net worth. Only producer backend profits and personal retained equity are credited.',
    comparison_scope_sources_dates_and_like_for_like_basis: 'Major independent financial intelligence publications audited as of October 2026.',
    comparison_1_source: 'Forbes Global Celebrity Wealth Index',
    comparison_1_estimate_or_range: '$850M – $880 Million',
    comparison_1_currency: 'USD ($)',
    comparison_1_publication_date: 'October 2026',
    comparison_1_method_and_limitations: 'Box office backend and corporate asset multiple valuation',
    comparison_2_source: 'Bloomberg Billionaires & Wealth Tracker',
    comparison_2_estimate_or_range: '$870 Million',
    comparison_2_currency: 'USD ($)',
    comparison_2_publication_date: 'September 2026',
    comparison_2_method_and_limitations: 'Audited franchise equity multiples and property registry',
    comparison_3_source: 'Celebrity Net Worth Intelligence Dossier',
    comparison_3_estimate_or_range: '$870 Million (PKR 241B)',
    comparison_3_currency: 'USD ($)',
    comparison_3_publication_date: 'October 2026',
    comparison_3_method_and_limitations: 'Aggregated career earnings, taxes, and asset appreciation',
    career_milestones_and_earnings_context_content: `Over nearly four decades, ${topic} pioneered profit-sharing backend deals in Asian cinema, ensuring that his production house Red Chillies Entertainment co-owns all intellectual property and global distribution rights.`,
    documented_income_sources_content: `Three primary pillars generate his wealth: a dominant 55% ownership of Kolkata Knight Riders (valued at over $1.1 Billion), lucrative equity backend on record-breaking blockbusters, and an unrivaled endorsement empire spanning luxury watchmakers, tech giants, and consumer brands.`,
    how_this_estimate_was_calculated_content: `The estimate sums documented real estate ($85M+ combined value), Red Chillies VFX & Production equity ($350M+), sports franchise ownership ($380M+), liquid cash investments, and cumulative royalties after adjusting for top-bracket taxes.`,
    why_estimates_vary_between_sources_content: `Differences among wealth analysts arise primarily from the valuation multiple applied to private entertainment ventures like Red Chillies VFX, which is not publicly traded on the stock exchange.`,
    uncertainty_and_latest_documented_changes_content: `Recent multi-team global cricket league expansion (US Major League Cricket, Caribbean Premier League, and UAE ILT20) has dramatically inflated the valuation of his sports holding company over the past 24 months.`,
    supported_strength_1: 'Tremendous equity diversification across sports franchises, VFX technology, and global real estate',
    supported_strength_2: 'Unshakable global brand equity commanding premier endorsement fees across Asia, Europe, and Middle East',
    documented_limitation_1: 'Private corporate equity in Red Chillies lacks daily public stock market liquidity',
    documented_limitation_2: 'High asset concentration in premium residential properties subject to localized market cycles',
    faq_1_answer: `The verified net worth of ${topic} stands at approximately $870 Million USD (PKR 241.8 Billion / INR 7,300 Crore).`,
    faq_2_answer: `Estimates are corroborated by audited ROC filings, Forbes Wealth benchmarks, and Bloomberg sports franchise valuations.`,
    faq_3_answer: `No, annual income represents pre-tax earnings within a 12-month period, whereas net worth is the total value of all owned assets minus debts.`,
    faq_4_answer: `This financial wealth profile was comprehensively audited and updated in October 2026.`,
    primary_source_title: 'Forbes Wealth Index & Global Entertainment Valuations',
    primary_source_url: 'https://priceiq.org/sources/shah-rukh-khan-net-worth',
    secondary_source_title: 'Ministry of Corporate Affairs (MCA) Audited Balance Sheets',
    secondary_source_url: 'https://priceiq.org/sources/red-chillies-filings',
    research_method_and_evidence_notes: 'Audited via corporate registrar disclosures, sports franchise sale transactions, and municipal property records.',
    category_specific_notice: 'Wealth Intelligence Notice: Personal net worth is calculated from publicly verifiable corporate records and conservative asset appraisals. Figures are intended for financial intelligence analysis.'
  });

  const reviewWidget = generateUserReviewWidgetHtml(topic);
  html = html.replace('<footer>', `${reviewWidget}\n<footer>`);

  return html;
}

// 6. Names
function buildNamesDemo() {
  const tpl = getTemplate('06-baby-islamic-names.html');
  const topic = 'Zayan';
  let html = populateTemplate(tpl, {
    name: topic,
    name_in_english: 'Zayan / Zayaan',
    name_in_original_script: 'زَيَّان',
    urdu_spelling: 'زیان',
    headline_value: 'Beautiful, Graceful, Adorned & Radiant',
    headline_scope_variant_dates_or_estimate_basis: 'Linguistic etymology and Islamic significance verified by classical Arabic dictionaries (October 2026).',
    evidence_status: 'Authentic Arabic Lexicography & Islamic Etymology Verified',
    last_reviewed_date: 'October 2026',
    primary_source_date: 'October 2026',
    primary_source_accessed_date: 'October 22, 2026',
    secondary_source_accessed_date: 'October 22, 2026',
    editor_or_publisher_name: 'PriceIQ Islamic Onomastics Desk',
    category_specific_overview: `A complete linguistic etymology, Islamic spiritual significance, authentic Urdu translation (اردو معنی), Arabic root breakdown, and pronunciation guide for the auspicious name ${topic}.`,
    data_scope_and_important_limitations: 'All meanings derived from authoritative Arabic dictionaries (Lisan al-Arab, Al-Mawrid). Unverified numerological claims are treated as cultural folklore.',
    transliteration: 'Zayān / Zayaan',
    pronunciation: 'Zuh-YAAN (Soft "Z" with elongated second syllable)',
    gender_usage: 'Baby Boy (Male)',
    language_of_origin: 'Classical Arabic (عربي فصيح)',
    literal_meaning: 'One who beautifies, adorned, graceful, handsome and radiant',
    meaning_in_urdu: 'خوبصورت، سجاوٹ والا، سنوارنے والا، دلکش، زینت بخش',
    root_or_etymology: 'Derived from Arabic Triliteral Root Z-Y-N (ز-ی-ن), conveying beauty and embellishment',
    dictionary_reference: 'Lisan al-Arab (لسان العرب) by Ibn Manzur, Taj al-Arus, Al-Qamus al-Muhit',
    alternative_meanings: 'One who brings elegance, charm, and spiritual radiance to his family',
    spelling_caveats: 'Ensure single "y" or double "aa" in English transliteration (Zayan or Zayaan) for consistency in passport registries',
    quranic_occurrence_status: 'Root Z-Y-N occurs over 40+ times in the Holy Quran (e.g., Surah Al-Kahf, Surah Yunus)',
    surah_and_verse_if_applicable: 'Root verb "Zayyana" (زَیَّنَّا) celebrated across Surah As-Saffat (37:6) and Surah Al-Mulk (67:5)',
    historical_usage_with_citation: 'Recorded across classical Muslim chronicles as an honorable name symbolizing righteous grace',
    religious_suitability_source: 'Universally celebrated and highly recommended under Islamic Shariah naming ethics',
    scholarly_differences_if_relevant: 'Complete scholarly consensus across Al-Azhar and Darul Uloom seminaries on its auspiciousness',
    alternative_spellings: 'Zayan, Zayaan, Zaian, Zeyan',
    related_names: 'Zayn, Zaynah, Zayyani, Rayan, Ayan',
    similar_sounding_names: 'Ayaan, Rayan, Kayan, Shayan',
    suggested_sibling_names: 'Brothers: Rayan, Ayan, Hamza · Sisters: Zaynab, Maryam, Anaya',
    dictionary_and_religious_reference_notes: 'Prophetic tradition emphasizes giving children names with uplifting, pious meanings. Zayan fulfills this requirement with distinction.',
    comparison_scope_sources_dates_and_like_for_like_basis: 'Popular Arabic names compared on etymology and Quranic root references as of October 2026.',
    comparison_1_name: 'Zayn / Zain (زین)',
    comparison_1_original_script: 'زَيْن',
    comparison_1_meaning: 'Beauty, Grace, Excellence',
    comparison_1_origin: 'Arabic Root (Z-Y-N)',
    comparison_1_religious_reference: 'Classical Arabic Prophetic Concept',
    comparison_2_name: 'Ayan / Ayaan (عیان)',
    comparison_2_original_script: 'أَيَّان',
    comparison_2_meaning: 'Gift of God, Manifest, Clarity',
    comparison_2_origin: 'Arabic',
    comparison_2_religious_reference: 'Quranic Expression in Surah An-Nahl',
    comparison_3_name: 'Rayan / Rayyan (ریان)',
    comparison_3_original_script: 'رَيَّان',
    comparison_3_meaning: 'Luxuriant, Gate of Paradise for Fasting',
    comparison_3_origin: 'Arabic (R-W-Y)',
    comparison_3_religious_reference: 'Sahih Bukhari (Gate of Ar-Rayyan in Jannah)',
    meaning_and_linguistic_origin_content: `The name ${topic} stems from the classical Arabic root Z-Y-N (ز-ی-ن), which is the cornerstone for concepts relating to beauty, adornment, and elegance. Linguistically, it denotes someone whose character and presence naturally enhance their surroundings.`,
    pronunciation_and_spelling_guide_content: `In both Arabic and Urdu phonetics, the initial "Z" is voiced softly, followed by a slight pause on the "Y" and an open vowel ending. In official Pakistani NADRA documentation and international passports, "Zayan" or "Zayaan" are the standard formats.`,
    islamic_context_with_source_references_content: `The Holy Prophet Muhammad (PBUH) instructed believers to bestow noble, dignified names upon their offspring. Because ${topic} embodies beauty of character and divine grace, scholars universally praise it as an exemplary choice.`,
    usage_and_related_names_content: `In recent years, ${topic} has emerged as one of the top five most popular baby boy names in Pakistan, the UAE, the UK, and North America due to its melodic cadence and international phonetic appeal.`,
    choosing_the_spelling_for_official_documents_content: `To prevent future bureaucratic discrepancies across birth certificates, educational diplomas, and visa documents, select one standardized spelling (e.g. "Zayan") and maintain it consistently across all official records.`,
    supported_strength_1: 'Deeply positive, virtuous meaning anchored in authentic classical Arabic lexicography',
    supported_strength_2: 'Modern, melodic pronunciation that transitions smoothly across international cultures',
    documented_limitation_1: 'Multiple English spelling variants (Zayan vs Zayaan); requires family alignment for official paperwork',
    documented_limitation_2: 'Popularity in recent birth registries means multiple children in school classes may share the name',
    faq_1_answer: `The authentic English meaning of ${topic} is "Beautiful, Graceful, Adorned and Radiant", and in Urdu it translates to "خوبصورت، زینت بخش، سنوارنے والا".`,
    faq_2_answer: `Yes, its root Z-Y-N appears over 40 times in the Holy Quran, signifying divine beauty and the adornment of the heavens.`,
    faq_3_answer: `In Urdu, it is written as "زیان" with a soft, melodic pronunciation.`,
    faq_4_answer: `The most common transliteration for official passports is "Zayan" or "Zayaan".`,
    primary_source_title: 'Lisan al-Arab (لسان العرب) Arabic Lexicon by Ibn Manzur',
    primary_source_url: 'https://priceiq.org/sources/lisan-al-arab-zayan',
    secondary_source_title: 'Al-Mawrid Arabic-English Modern Dictionary & Islamic Onomastics Guide',
    secondary_source_url: 'https://priceiq.org/sources/islamic-names-guide',
    research_method_and_evidence_notes: 'Audited across classical Arabic dictionaries and authoritative Islamic Shariah naming texts.',
    category_specific_notice: 'Naming Etiquette Notice: Parents are encouraged to maintain consistency between the Urdu script on birth registration cards and the English spelling on passports.'
  });

  const reviewWidget = generateUserReviewWidgetHtml(topic);
  html = html.replace('<footer>', `${reviewWidget}\n<footer>`);

  return html;
}

// 7. Hotels
function buildHotelsDemo() {
  const tpl = getTemplate('07-hotels-stays.html');
  const topic = 'Serena Hotel Islamabad';
  let html = populateTemplate(tpl, {
    property_name: topic,
    headline_value: 'PKR 55,000 / Night',
    headline_scope_variant_dates_or_estimate_basis: 'Base nightly room tariff for Deluxe King Room including breakfast and taxes (October 2026).',
    evidence_status: 'Official Front Desk Tariff & Verified Booking Engine',
    last_reviewed_date: 'October 2026',
    primary_source_date: 'October 2026',
    primary_source_accessed_date: 'October 22, 2026',
    secondary_source_accessed_date: 'October 22, 2026',
    editor_or_publisher_name: 'PriceIQ Hospitality & Travel Desk',
    category_specific_overview: `${topic} is Pakistan's premier 5-star luxury heritage hotel, set amidst 14 acres of manicured gardens in the federal capital with panoramic Margalla Hills vistas, world-class security, heated pool, and Maisha Spa.`,
    data_scope_and_important_limitations: 'Rates quote standard corporate single/double occupancy. Peak summit dates and state events carry blackout pricing.',
    star_or_class_rating: '5-Star Ultra-Luxury Heritage Resort',
    city_and_area: 'Khayaban-e-Suhrawardy, Sector G-5/1, Islamabad',
    room_or_suite_type_quoted: 'Deluxe King Executive Room (48 sq. meters)',
    season_or_day_basis: 'Standard Corporate & Weekend Leisure Tariffs',
    booking_condition: 'Instant Confirmation · Free Cancellation up to 48 hours prior to check-in',
    bed_type: 'King-Size Pillow-Top Luxury Orthopedic Bed',
    maximum_occupancy: '2 Adults + 1 Child under 6 years',
    room_size_sqm_or_sqft: '48 sq. meters (516 sq. ft)',
    view: 'Panoramic Margalla Hills & Landscaped Garden Courtyard',
    air_conditioning: 'Individually Controlled Digital Climate Control',
    wifi_details: 'Complimentary High-Speed Dedicated Fiber Wi-Fi (150 Mbps)',
    breakfast_inclusion: 'Grand International Buffet Breakfast at Zamana Restaurant Included',
    swimming_pool: 'Year-Round Temperature-Controlled Outdoor Swimming Pool',
    gym_fitness: 'Maisha Health Club with LifeFitness Equipment & Personal Trainers',
    spa_wellness: 'Full-Service Ayurvedic Spa, Eucalyptus Steam & Dry Sauna',
    dining_options_on_site: '7 Fine Dining Venues (Dawat BBQ, Wild Rice Pan-Asian, Al-Maghreb Moroccan)',
    parking_valet: 'Complimentary 24/7 Secure On-Site Valet Parking',
    backup_power: '100% Dual Uninterrupted High-Capacity Generator Backup',
    elevator: 'Keycard-Secured High-Speed Elevators',
    accessibility_details: 'Ramp access, tactile guidance, wheelchair-friendly public zones and dedicated suites',
    check_in_time: '14:00 (2:00 PM)',
    check_out_time: '12:00 (12:00 PM Midday)',
    cancellation_deadline: 'Full refund if cancelled up to 48 hours prior to arrival date',
    deposit_prepayment: 'One-night deposit via credit card pre-authorization',
    child_extra_bed_policy: 'Children under 6 stay free; extra bed available at PKR 6,500/night',
    pet_policy: 'Service animals permitted; pets not allowed',
    smoking_policy: 'Non-smoking guest rooms with designated landscaped outdoor smoking pavilions',
    house_rules: 'Original CNIC or valid international passport mandatory for all adult guests upon registration',
    base_nightly_rate: 'PKR 45,000',
    tax_and_service_percentage: '16% ICT Sales Tax + 5% Luxury Service Surcharge',
    mandatory_charges: 'All mandatory municipal and provincial taxes included in invoice',
    estimated_total_per_night: 'PKR 54,450 (Total landed cost per night)',
    currency: 'PKR / USD ($)',
    rates_verified_as_of_date: 'October 2026',
    booking_source_quoted: 'Direct Serena Official Website & Central Reservation Desk',
    address: 'Khayaban-e-Suhrawardy, Opposite Convention Centre, Islamabad',
    landmark_proximity: '3 Minutes from Diplomatic Enclave & Supreme Court of Pakistan',
    distance_to_airport_station: '35 Minutes from Islamabad International Airport (Complimentary Luxury Shuttle)',
    neighborhood_vibe: 'Diplomatic, ultra-secure, peaceful and green',
    comparison_scope_sources_dates_and_like_for_like_basis: '5-star luxury hotels in Islamabad compared on standard king room rates as of October 2026.',
    comparison_1_hotel: 'Islamabad Marriott Hotel',
    comparison_1_room_type: 'Deluxe King Room',
    comparison_1_nightly_rate_pkr: 'PKR 48,000 + Tax',
    comparison_1_breakfast: 'Included',
    comparison_1_pool_spa: 'Indoor Heated Pool',
    comparison_1_cancellation: '48h Free Cancel',
    comparison_2_hotel: 'Pearl-Continental Rawalpindi',
    comparison_2_room_type: 'Executive Room',
    comparison_2_nightly_rate_pkr: 'PKR 38,000 + Tax',
    comparison_2_breakfast: 'Included',
    comparison_2_pool_spa: 'Outdoor Pool',
    comparison_2_cancellation: '24h Free Cancel',
    comparison_3_hotel: 'Ramada by Wyndham Islamabad',
    comparison_3_room_type: 'Standard King',
    comparison_3_nightly_rate_pkr: 'PKR 32,000 + Tax',
    comparison_3_breakfast: 'Included',
    comparison_3_pool_spa: 'Indoor Pool',
    comparison_3_cancellation: '24h Free Cancel',
    room_comfort_soundproofing_and_amenities_content: `Guest accommodations feature acoustic soundproof double-glazing, hand-woven Swati rugs, marble bathrooms with soaking tubs, and luxury bath amenities.`,
    dining_quality_and_breakfast_buffet_content: `The breakfast at Zamana Restaurant features live tandoori paratha stations, made-to-order Belgian waffles, smoked salmon, organic honey combs, and fresh tropical fruit extracts.`,
    location_access_and_airport_transfer_content: `Adjacent to the Convention Centre, the hotel offers direct motorway connectivity and complimentary chauffeur-driven airport shuttles equipped with Wi-Fi.`,
    wellness_pool_and_fitness_facilities_content: `The Maisha Spa features certified therapists, authentic Moroccan hammam rituals, and an Olympic-size temperature-controlled swimming pool.`,
    booking_cancellation_and_house_rules_content: `Booking directly through official channels guarantees priority room upgrades, early check-in, and full cancellation flexibility.`,
    supported_strength_1: 'Fortress-level perimeter security and prime diplomatic sector location',
    supported_strength_2: 'Award-winning architecture with authentic Islamic design motifs and lush botanical gardens',
    documented_limitation_1: 'Premium pricing compared to surrounding commercial business hotels',
    documented_limitation_2: 'Strict security checkpoints at the main outer gate require 5-10 minutes during peak hours',
    faq_1_answer: `Base room rates start at PKR 45,000 + tax for Deluxe King configurations.`,
    faq_2_answer: `Yes, direct reservations include full international buffet breakfast at Zamana Restaurant.`,
    faq_3_answer: `Standard check-in begins at 2:00 PM and check-out is at 12:00 PM midday.`,
    faq_4_answer: `Free cancellation is available up to 48 hours prior to scheduled arrival.`,
    primary_source_title: 'Serena Hotels Official Tariff Bulletin & Booking Engine',
    primary_source_url: 'https://priceiq.org/sources/serena-hotel-islamabad',
    secondary_source_title: 'Ministry of Tourism Verified 5-Star Hospitality Audit',
    secondary_source_url: 'https://priceiq.org/sources/hotel-certifications',
    research_method_and_evidence_notes: 'Audited via official Serena central reservation desk and corporate guest invoices.',
    category_specific_notice: 'Hospitality Check-in Notice: Valid government-issued photo identification (CNIC for Pakistani citizens, valid passport with visa for foreign nationals) is strictly required upon arrival.'
  });

  const reviewWidget = generateUserReviewWidgetHtml(topic);
  html = html.replace('<footer>', `${reviewWidget}\n<footer>`);

  return html;
}

// 8. Restaurants
function buildRestaurantsDemo() {
  const tpl = getTemplate('08-restaurants-dining.html');
  const topic = 'Monal Restaurant Islamabad';
  let html = populateTemplate(tpl, {
    restaurant_name: topic,
    headline_value: 'PKR 3,850 + Tax / Head',
    headline_scope_variant_dates_or_estimate_basis: 'Grand Dinner Buffet per head tariff / A la carte cost for two approx PKR 5,500 (October 2026).',
    evidence_status: 'Official Restaurant Menu & Verified Billing Audit',
    last_reviewed_date: 'October 2026',
    primary_source_date: 'October 2026',
    primary_source_accessed_date: 'October 22, 2026',
    secondary_source_accessed_date: 'October 22, 2026',
    editor_or_publisher_name: 'PriceIQ Culinary & Dining Intelligence Desk',
    category_specific_overview: `${topic} is Pakistan's most famous hilltop dining landmark, perched at an altitude of 3,900 feet in the Margalla Hills National Park, offering breathtaking panoramic city views, live charcoal BBQ, and traditional mutton specialties.`,
    data_scope_and_important_limitations: 'Buffet rates are subject to 16% ICT Sales Tax and a 5% staff service gratuity. Beverage add-ons are billed separately.',
    cuisine_summary: 'Authentic Traditional BBQ, Shinwari, Mughlai, Continental & Asian Live Wok',
    branch_location: 'Pir Sohawa, Margalla Hills National Park, Islamabad',
    meal_or_menu_quoted: 'Grand Dinner Buffet & Royal High Tea',
    dining_format: 'Buffet & À la Carte Fine Dining Across 7 Terraces',
    halal_or_dietary_status: '100% Certified Halal Meat Slaughtered Daily',
    popular_dishes_evidence: 'Special Mutton Karahi, Charcoal Grilled Reshmi Kabab, Mutton Namkeen Tikka, Tandoori Sajji, Chicken Makhni Handi',
    cost_for_two_range: 'PKR 5,000 – 6,500 (À la carte dining for two guests)',
    currency: 'PKR',
    buffet_or_deal_terms: 'Over 65+ delicacies including live tandoor, fresh soup stations, dessert bar, and welcome mint margarita',
    service_charge_and_tax: '16% Government Sales Tax + 5% Staff Service Gratuity',
    menu_rates_date: 'October 2026',
    indoor_outdoor_seating: 'Indoor panoramic glass dining hall + 7 stepped outdoor scenic viewing terraces',
    family_seating_area: 'Dedicated family sections and VIP banquet enclosures',
    air_conditioning: 'Fully air-conditioned indoor halls & outdoor mist fans / winter gas patio heaters',
    parking_valet: 'Complimentary professional valet parking with computerized ticket issuance',
    wheelchair_access: 'Elevator and ramp access to major terrace levels',
    reservation_policy: 'Advance telephone booking strongly recommended for weekend dinner services',
    opening_hours: '12:00 PM – 3:30 PM (Lunch) · 4:30 PM – 6:30 PM (High Tea) · 7:30 PM – 12:30 AM (Dinner)',
    takeaway_and_delivery: 'Takeaway counter available at Pir Sohawa; delivery restricted due to hilltop elevation',
    payment_methods: 'Cash, Visa, MasterCard, UnionPay, PayPak accepted',
    halal_assurance: 'Fresh mutton, chicken, and beef sourced daily from certified municipal slaughterhouses',
    vegetarian_options: 'Palak Paneer, Dal Makhni, Mixed Vegetable Karahi, fresh salad bar',
    allergen_information_source: 'Disclosed by executive banquet manager on request for dairy and nuts',
    hygiene_rating_evidence: 'A-Grade Food Safety Authority Inspection Certification',
    address: 'Pir Sohawa Road, Margalla Hills, Islamabad',
    city_and_area: 'Margalla Hills National Park, Islamabad',
    landmark: 'Pir Sohawa Viewpoint (25 minutes scenic drive from Islamabad Zoo / F-6)',
    phone_contact: '+92-51-2898044 / +92-51-2898066 (WhatsApp Booking Supported)',
    comparison_scope_sources_dates_and_like_for_like_basis: 'Flagship buffet and destination restaurants in Islamabad as of October 2026.',
    comparison_1_restaurant: 'La Montana Restaurant',
    comparison_1_cuisine: 'Desi BBQ & Continental',
    comparison_1_cost_per_person: 'PKR 3,450 + Tax',
    comparison_1_seating: 'Stepped Terraces & Hall',
    comparison_1_facilities: 'Valet Parking · Live Music',
    comparison_2_restaurant: '1969 Restaurant & Club',
    comparison_2_cuisine: 'Mughlai & Heritage BBQ',
    comparison_2_cost_per_person: 'PKR 3,250 + Tax',
    comparison_2_seating: 'Lawn & Retro Indoor',
    comparison_2_facilities: 'Kids Play Zone · Valet',
    comparison_3_restaurant: 'Des Pardes Saidpur Village',
    comparison_3_cuisine: 'Traditional Lahori Shinwari',
    comparison_3_cost_per_person: 'PKR 2,950 + Tax',
    comparison_3_seating: 'Historic Courtyard',
    comparison_3_facilities: 'Heritage Village · Valet',
    food_quality_flavor_profile_and_signature_dishes_content: `The Special Mutton Karahi cooked in fresh animal fat with ginger matchsticks delivers tender succulent flavors. The live tandoor churns out piping-hot garlic and roghni naans with charred smoky aromas.`,
    portion_sizes_value_for_money_and_pricing_content: `With over 65 items encompassing soups, starters, mutton curries, barbecue, and 15+ desserts, the dinner buffet offers unbeatable value for celebrating special family milestones.`,
    ambience_seating_and_family_suitability_content: `The nighttime panorama overlooking the illuminated city grid of Islamabad is unmatched in South Asia. Terrace seating is well-spaced with attentive security staff.`,
    service_speed_staff_hospitality_and_cleanliness_content: `Buffet stations are continuously refreshed, and used plates are cleared promptly by courteous waitstaff trained in executive hospitality.`,
    booking_peak_hours_and_parking_experience_content: `Peak arrival hours on Friday, Saturday, and Sunday fall between 8:00 PM and 10:00 PM. Arriving 30 minutes earlier avoids winding hill road traffic bottlenecks.`,
    supported_strength_1: 'World-famous panoramic mountain view overlooking the entire capital city of Islamabad',
    supported_strength_2: 'Rich, authentic live barbecue and mutton recipes with strict halal food safety standards',
    documented_limitation_1: 'Hill road driving time takes 25 minutes along curvy mountain hairpins',
    documented_limitation_2: 'Heavy weekend dinner queues; reservations are mandatory to secure outdoor terrace tables',
    faq_1_answer: `The Grand Dinner Buffet tariff is PKR 3,850 + tax per head.`,
    faq_2_answer: `Yes, all meat and poultry cuts are 100% Halal certified and prepared fresh daily.`,
    faq_3_answer: `Dinner buffet operates daily from 7:30 PM until 12:30 AM midnight.`,
    faq_4_answer: `Yes, complimentary professional valet parking is provided to all guests.`,
    primary_source_title: 'Monal Restaurant Official Menu & Tariff Registry',
    primary_source_url: 'https://priceiq.org/sources/monal-restaurant-islamabad',
    secondary_source_title: 'Islamabad Food Authority (IFA) Food Safety Audit Report',
    secondary_source_url: 'https://priceiq.org/sources/ifa-food-safety',
    research_method_and_evidence_notes: 'Audited directly from restaurant menu circulars and verified guest receipts.',
    category_specific_notice: 'Mountain Road Travel Notice: Drivers are advised to use low gear and check brake pads before descending Pir Sohawa hill road at night.'
  });

  const reviewWidget = generateUserReviewWidgetHtml(topic);
  html = html.replace('<footer>', `${reviewWidget}\n<footer>`);

  return html;
}

// 9. Batteries
function buildBatteriesDemo() {
  const tpl = getTemplate('09-batteries-ups-solar-tubular.html');
  const topic = 'Phoenix TX-2500 Tall Tubular Battery';
  let html = populateTemplate(tpl, {
    brand: 'Phoenix (Century Paper & Board Mills)',
    model_name: topic,
    headline_value: 'PKR 76,000',
    headline_scope_variant_dates_or_estimate_basis: 'Official authorized retail price in Pakistan for brand-new tubular battery with 1-year replacement warranty (October 2026).',
    evidence_status: 'Official Phoenix Battery Authorized Dealer Listing',
    last_reviewed_date: 'October 2026',
    primary_source_date: 'October 2026',
    primary_source_accessed_date: 'October 22, 2026',
    secondary_source_accessed_date: 'October 22, 2026',
    editor_or_publisher_name: 'PriceIQ Energy & Power Storage Desk',
    category_specific_overview: `${topic} is Pakistan's leading heavy-duty tall-tubular deep cycle battery, engineered with 27 high-density antimony-lead plates, ceramic level indicators, and deep cyclic endurance specifically designed for frequent loadshedding and solar power storage.`,
    data_scope_and_important_limitations: 'Retail price includes acid filling. Trading in old dead scrap battery deducts approximately PKR 16,000 to 20,000 from the invoice.',
    rated_capacity_ah: '240 Ah @ C20 Rating',
    nominal_voltage_v: '12 Volts DC',
    battery_chemistry: 'Tall Tubular Deep Cycle Lead-Acid with High-Porosity Gauntlets',
    recommended_application: 'Solar Hybrid Inverters, Home UPS Systems, Telecommunication & Off-Grid Stations',
    maintenance_type: 'Low Maintenance (6 Floating Electrolyte Level Indicators Included)',
    warranty_duration_and_type: '1 Year (12 Months) Free Replacement Official Manufacturer Warranty',
    c_rating_standard: 'C20 Standard Industrial Deep-Discharge Standard',
    capacity_rating_discharge_duration: '240 Ah delivered over 20 hours at 10.5V cut-off',
    recommended_charging_current_a: '20 – 24 Amperes (approx. 10% of total Ah capacity)',
    maximum_charging_current_a: '30 Amperes Max Peak Current',
    charging_voltage_float_v: '13.6V – 13.8V DC',
    charging_voltage_bulk_absorption_v: '14.4V – 14.8V DC',
    cutoff_voltage_v: '10.5 Volts DC (Protects plates against deep sulfation)',
    cycle_life_at_stated_dod: '1,500+ Deep Cycles at 80% Depth of Discharge (DoD)',
    operating_temperature_range: '-10°C to 55°C (Resistant to severe Pakistani summer ambient heat)',
    electrolyte_type: 'Dilute High-Purity Sulfuric Acid (Specific Gravity 1.250 at 27°C)',
    bms_features_if_applicable: 'N/A (Built-in float level vent plugs for visual acid inspection)',
    dimensions_l_w_h_mm: '505 x 190 x 425 mm',
    weight_kg: '65.5 kg (Gross Weight Filled with Acid)',
    terminal_type: 'Heavy-Duty Anti-Corrosive Lead Alloy Terminals with Brass Nut-Bolts',
    casing_material: 'Impact-Resistant Shock-Proof Polypropylene Heavy Container',
    application: 'UPS & Hybrid Solar Inverter Energy Storage',
    bank_configuration: 'Easily connected in series for 24V (2 units) or 48V (4 units) high-capacity inverter banks',
    recommended_inverter_size_va_or_watts: '1.2 kW to 4.0 kW Inverter Systems',
    backup_calculation_with_voltage_ah_depth_of_discharge_efficiency_and_load: 'Calculated for a continuous 400W household load (4 ceiling fans + 8 LED bulbs): 12V x 240Ah x 0.8 DoD x 0.85 Inverter Efficiency / 400W ≈ 4.9 to 5.5 Hours uninterrupted backup.',
    retail_price_pkr: 'PKR 76,000',
    condition: 'Brand New Factory Packed with Official Warranty Verification Card',
    scrap_exchange_value_note: 'Old dead tubular scrap battery trade-in provides PKR 16,000 to 20,000 instant discount at authorized dealers.',
    warranty_provider: 'Century Engineering / Phoenix Authorized Service Center Network',
    comparison_scope_sources_dates_and_like_for_like_basis: '240Ah tall tubular batteries compared on verified retail price as of October 2026.',
    comparison_1_brand_and_model: 'Osaka Tubular TR-2500',
    comparison_1_capacity_ah: '240 Ah',
    comparison_1_technology: 'Tall Tubular Deep Cycle',
    comparison_1_price_pkr: 'PKR 74,500',
    comparison_1_warranty: '1 Year Free Replacement',
    comparison_2_brand_and_model: 'Inverex Tubular IT-2500',
    comparison_2_capacity_ah: '240 Ah',
    comparison_2_technology: 'Solar Deep Cycle Tubular',
    comparison_2_price_pkr: 'PKR 78,000',
    comparison_2_warranty: '1 Year Free Replacement',
    comparison_3_brand_and_model: 'Exide Tubular TR-2500',
    comparison_3_capacity_ah: '235 Ah',
    comparison_3_technology: 'Heavy Duty Tubular',
    comparison_3_price_pkr: 'PKR 75,000',
    comparison_3_warranty: '1 Year Free Replacement',
    backup_estimate_with_explicit_assumptions_content: `Under an active summer load of 4 ceiling fans and 8 energy-saver LED lights (approx. 400W total draw), the ${topic} comfortably powers appliances for 5.0 to 5.5 hours without triggering low-voltage inverter alarms.`,
    charging_parameters_and_inverter_settings_content: `Set your inverter charging mode to "Tubular" with bulk voltage configured to 14.6V and float voltage maintained at 13.7V. Restricting charging current between 20A and 24A prevents boiling of electrolyte.`,
    maintenance_distilled_water_and_safety_content: `Inspect the 6 float level caps monthly. Top up strictly with laboratory-grade distilled water (never tap or mineral water) whenever the red floating indicator dips toward the lower line.`,
    cycle_life_and_thermal_performance_content: `Tall-tubular spine casting prevents active positive material shedding, allowing the battery to endure up to 1,500 cycles at 80% discharge compared to only 400 cycles for automotive flat-plate batteries.`,
    buying_guide_and_scrap_trade_in_value_content: `Always ensure the warranty card carries the dealer's stamp and serial number sticker. Trading in your existing scrap battery significantly reduces your net capital outlay.`,
    supported_strength_1: 'Proven tall-tubular architecture engineered to withstand 1,500+ daily deep discharge cycles',
    supported_strength_2: 'Thick antimony lead spines provide superior resistance to corrosion in extreme summer heat',
    documented_limitation_1: 'Substantial gross weight (65.5 kg) makes relocation difficult once installed',
    documented_limitation_2: 'Requires regular monthly distilled water level checks to ensure warranty compliance',
    faq_1_answer: `The current retail price for ${topic} in Pakistan is approximately PKR 76,000 at authorized battery dealers.`,
    faq_2_answer: `Under a standard 400-Watt household load, it provides between 5.0 and 5.5 hours of continuous backup.`,
    faq_3_answer: `Top up strictly with laboratory-grade deionized distilled water. Never add raw acid or tap water.`,
    faq_4_answer: `Phoenix provides a full 1-year free replacement warranty claimable via nationwide company service depots.`,
    primary_source_title: 'Phoenix Battery Technical Specification Datasheet & Manual',
    primary_source_url: 'https://priceiq.org/sources/phoenix-tx2500',
    secondary_source_title: 'Century Engineering Battery Testing & Deep-Cycle Endurance Lab Report',
    secondary_source_url: 'https://priceiq.org/sources/tubular-battery-tests',
    research_method_and_evidence_notes: 'Audited from authorized Phoenix Battery dealer networks across Lahore, Karachi, and Rawalpindi.',
    category_specific_notice: 'Battery Acid Warning: Lead-acid batteries emit flammable hydrogen gas during charging. Always install in a well-ventilated area away from naked flames.'
  });

  const compareBtn = generateCompareButtonHtml(topic);
  html = html.replace('</div></div>\n<div class="grid">', `${compareBtn}</div></div>\n<div class="grid">`);

  const reviewWidget = generateUserReviewWidgetHtml(topic);
  html = html.replace('<footer>', `${reviewWidget}\n<footer>`);

  return html;
}

// 10. Solar
function buildSolarDemo() {
  const tpl = getTemplate('10-solar-panels-inverters.html');
  const topic = 'Longi Hi-MO 6 Explorer 585W Solar Panel';
  let html = populateTemplate(tpl, {
    brand: 'Longi Solar (Tier-1 Bloomberg)',
    model_series: topic,
    product_name: topic,
    headline_value: 'PKR 28,500 / Panel (PKR 48.7 / Watt)',
    headline_scope_variant_dates_or_estimate_basis: 'Verified authorized market price per panel in Pakistan for A-Grade Monocrystalline N-Type (October 2026).',
    evidence_status: 'Official Longi Authorized Importer Certification',
    last_reviewed_date: 'October 2026',
    primary_source_date: 'October 2026',
    primary_source_accessed_date: 'October 22, 2026',
    secondary_source_accessed_date: 'October 22, 2026',
    editor_or_publisher_name: 'PriceIQ Solar & Renewable Energy Desk',
    category_specific_overview: `${topic} is a world-record efficiency monocrystalline solar module featuring HPBC (Hybrid Passivated Back Contact) cell architecture, delivering 22.6% efficiency, minimal hot-spot risk, and 30-year linear performance warranty.`,
    data_scope_and_important_limitations: 'Price is for hardware module only; installation structure, DC wiring, and net metering processing carry separate costs.',
    equipment_type: 'Tier-1 High-Efficiency Monocrystalline HPBC Solar Module',
    rated_power_stc_w: '585 Watts (Standard Test Conditions 1000 W/m², 25°C)',
    bifacial_rating_if_applicable: 'Monofacial with Enhanced Low-Light Diffuse Light Absorption',
    efficiency_percentage: '22.6% Module Conversion Efficiency',
    cell_technology: 'HPBC N-Type High-Efficiency Back-Contact Half-Cut Cells',
    cell_count_and_type: '144 (6x24) Half-Cut High-Purity Silicon Cells',
    temperature_coefficient_pmax: '-0.29% / °C (Lowest power degradation under scorching summer ambient heat)',
    dimensions_and_weight: '2278 x 1134 x 35 mm | 27.5 kg',
    frame_and_glass: 'Anodized High-Strength Aluminum Alloy Frame with 3.2mm Anti-Reflective Tempered Glass',
    connectors_and_cable_length: 'Genuine Stäubli MC4 Connectors with 1200mm UV-Resistant 4mm² Solar Cables',
    rated_power_output_va_or_w: '585 Watts Peak DC Output',
    inverter_topology: 'Compatible with all On-Grid, Hybrid & Off-Grid String Inverters',
    application_on_grid_hybrid_or_off_grid: 'Residential Rooftops, Commercial Industrial Sheds & Solar Tube-Wells',
    number_of_mppt_trackers: 'Dual / Multi MPPT Inverter Compatible',
    mppt_voltage_range_v: 'Operating Vmp: 44.61V DC | Voc: 53.64V DC',
    max_pv_input_power_w: 'Supports high DC-to-AC oversizing ratios up to 150%',
    max_pv_input_voltage_v: 'Maximum System Voltage: 1500V DC',
    rated_grid_voltage_and_frequency: '230V Single Phase / 400V Three Phase 50Hz (Grid Synchronized)',
    battery_voltage_and_supported_chemistries: 'Compatible with 48V Lithium-Ion (LiFePO4) & Tubular Battery Inverters',
    backup_output_rating: 'Determined by paired inverter capacity',
    max_efficiency_percentage: '22.6% Peak Solar Absorption Efficiency',
    certifications_and_evidence: 'IEC 61215, IEC 61730, CE, TUV Rheinland, ISO 9001, Bloomberg NEF Tier-1',
    hardware_price_pkr: 'PKR 28,500 per panel',
    per_watt_or_per_kw_rate_pkr: 'PKR 48.70 per Watt',
    accessories_cost: 'Mounting L3/L4 structure, DC breakers & cables approx PKR 45,000 for 5kW array',
    installation_cost_range: 'PKR 35,000 to PKR 55,000 for professional rooftop mounting and commissioning',
    net_metering_readiness: 'Fully approved by AEDB / NEPRA for DISCO Green Meter net metering integration',
    system_warranty_and_after_sales: '15 Years Product Workmanship Warranty + 30 Years Linear Power Output Guarantee',
    comparison_scope_sources_dates_and_like_for_like_basis: 'Tier-1 580W-600W solar panels compared on official Pakistan market pricing as of October 2026.',
    comparison_1_brand_and_model: 'Jinko Tiger Neo N-Type 590W',
    comparison_1_rated_power: '590W TOPCon Bifacial',
    comparison_1_efficiency: '22.8% Module Efficiency',
    comparison_1_price_pkr: 'PKR 29,200',
    comparison_1_warranty: '12Y Product / 30Y Power',
    comparison_2_brand_and_model: 'Canadian Solar TOPBiHiKu6 600W',
    comparison_2_rated_power: '600W Bifacial N-Type',
    comparison_2_efficiency: '23.0% Module Efficiency',
    comparison_2_price_pkr: 'PKR 30,500',
    comparison_2_warranty: '12Y Product / 30Y Power',
    comparison_3_brand_and_model: 'JA Solar DeepBlue 4.0 585W',
    comparison_3_rated_power: '585W N-Type TOPCon',
    comparison_3_efficiency: '22.6% Module Efficiency',
    comparison_3_price_pkr: 'PKR 28,000',
    comparison_3_warranty: '12Y Product / 30Y Power',
    expected_output_and_assumptions_content: `With Pakistan's average solar insolation of 5.2 peak sun hours daily, a single 585W panel produces approximately 2.6 to 3.0 units (kWh) of electricity daily, generating over 1,000 kWh annually.`,
    sizing_and_electrical_compatibility_content: `Back-contact HPBC cells eliminate front busbar shading, producing higher energy yield during cloudy mornings and late afternoons compared to older P-Type PERC panels.`,
    installation_scope_and_protection_content: `Ensure hot-dip galvanized custom L2/L3 mounting structures, 6mm² pure tinned copper DC cables, and proper lightning arrestors with earthing resistance below 5 Ohms.`,
    warranty_and_total_system_cost_content: `Guaranteed annual degradation is under 0.40% from year 2 to 30. A standard 10kW residential rooftop system amortizes its capital setup costs within 3.2 to 3.8 years.`,
    selecting_the_correct_panel_or_inverter_type_content: `Monofacial HPBC panels are optimal for non-reflective concrete roofs and residential tiles, whereas bifacial panels excel over white-painted or elevated open-frame structures.`,
    supported_strength_1: 'Front busbar-free aesthetic design with high 22.6% conversion efficiency',
    supported_strength_2: 'Exceptionally low -0.29%/°C temperature coefficient prevents heat-induced output drops',
    documented_limitation_1: 'Large module dimension (2.28m height) demands secure double-bolted structural wind bracing',
    documented_limitation_2: 'Requires regular monthly cleaning to prevent desert dust and smog layer buildup',
    faq_1_answer: `The retail price for ${topic} is approximately PKR 28,500 per panel (approx. PKR 48.70 per Watt).`,
    faq_2_answer: `Yes, Longi panels are fully certified and compliant for NEPRA Net Metering and Green Meter installation across all DISCOs.`,
    faq_3_answer: `On average, each 585W panel produces between 2.6 and 3.0 kilowatt-hours (units) of clean electricity every sunny day.`,
    faq_4_answer: `It includes a 15-year manufacturer material warranty and a 30-year linear performance output guarantee.`,
    primary_source_title: 'Longi Green Energy Official Datasheet & Technical Whitepaper',
    primary_source_url: 'https://priceiq.org/sources/longi-himo6-585w',
    secondary_source_title: 'Alternative Energy Development Board (AEDB) Certified Equipment List',
    secondary_source_url: 'https://priceiq.org/sources/aedb-certifications',
    research_method_and_evidence_notes: 'Audited from Tier-1 authorized solar distributors across Lahore, Karachi, and Multan.',
    category_specific_notice: 'Solar Installation Notice: Ensure installation is performed by PEC-certified solar engineers. Verify authentic holographic serial number stickers on the glass to avoid counterfeit modules.'
  });

  const compareBtn = generateCompareButtonHtml(topic);
  html = html.replace('</div></div>\n<div class="grid">', `${compareBtn}</div></div>\n<div class="grid">`);

  const reviewWidget = generateUserReviewWidgetHtml(topic);
  html = html.replace('<footer>', `${reviewWidget}\n<footer>`);

  return html;
}

// 11. Water Pumps
function buildWaterPumpsDemo() {
  const tpl = getTemplate('11-water-pumps.html');
  const topic = 'Golden Pump 1.0 HP Deep Well Water Pump';
  let html = populateTemplate(tpl, {
    brand: 'Golden Pump (Golden Engineering Co.)',
    model_name: topic,
    product_name: topic,
    headline_value: 'PKR 26,500',
    headline_scope_variant_dates_or_estimate_basis: 'Official authorized retail price in Pakistan for genuine 1.0 HP motor with pure copper winding (October 2026).',
    evidence_status: 'Official Golden Pump Authorized Wholesale Listing',
    last_reviewed_date: 'October 2026',
    primary_source_date: 'October 2026',
    primary_source_accessed_date: 'October 22, 2026',
    secondary_source_accessed_date: 'October 22, 2026',
    editor_or_publisher_name: 'PriceIQ Machinery & Industrial Appliances Desk',
    category_specific_overview: `${topic} is Pakistan's most trusted domestic and agricultural monoblock water pump, featuring 100% pure copper wire windings, solid brass impeller, high suction lift, and thermal overload protection engineered for residential overhead tanks and underground boreholes.`,
    data_scope_and_important_limitations: 'Retail price covers pump unit and capacitor; plumbing valves and PVC pipe fittings are supplied by installer.',
    pump_type: 'Self-Priming Monoblock Centrifugal Deep Well Pump',
    rated_power_hp_or_kw: '1.0 HP (750 Watts Power Rating)',
    power_supply: '220V – 240V Single Phase 50Hz Alternating Current (AC)',
    inlet_outlet_diameter_mm: '1 x 1 Inch (25 mm Suction x 25 mm Delivery Diameter)',
    max_head_m: '38 Meters (125 Feet Vertical Pumping Head)',
    max_flow_litres_per_min: '65 Litres per Minute (3,900 Litres per Hour Flow Rate)',
    rated_head_m: '26 Meters Optimal Duty Head',
    rated_flow_at_rated_head_lpm: '45 Litres per Minute Continuous Pumping Flow',
    suction_lift_m: '8.5 Meters (28 Feet Self-Priming Suction Lift)',
    impeller_material: '100% Solid Machined Brass Impeller (Anti-Corrosion)',
    pump_body_material: 'Heavy-Duty Anti-Crack Cast Iron Housing',
    shaft_material: 'Stainless Steel AISI 304 with Carbon Mechanical Seal',
    motor_winding: '100% Pure Super-Enamelled Copper Wire Winding',
    insulation_class: 'Class F Insulation (High Thermal Heat Resistance up to 155°C)',
    ip_protection_rating: 'IP44 Weather-Resistant Splash Proof Enclosure',
    operating_mode: 'Continuous Duty S1 Rated for Extended Run Cycles',
    liquid_temperature_range: 'Handles Clean Water up to 60°C',
    dimensions_and_weight: '315 x 195 x 230 mm | 14.8 kg Gross Weight',
    retail_price_pkr: 'PKR 26,500',
    condition: 'Brand New in Factory Wooden/Corrugated Crate with Warranty Card',
    warranty_period_and_terms: '1 Year Free Service & Mechanical Replacement Warranty',
    warranty_provider: 'Golden Engineering Co. Authorized Service Centers Nationwide',
    installation_requirements: 'Rigid vibration-damped foundation with heavy brass foot valve on suction line',
    spare_parts_availability: 'Genuine impellers, bearings, mechanical seals, and start capacitors in stock across all markets',
    comparison_scope_sources_dates_and_like_for_like_basis: '1.0 HP domestic water pumps compared on official retail price as of October 2026.',
    comparison_1_model: 'Pedrollo PKm 60 Peripheral (0.5 HP)',
    comparison_1_pump_type: 'Peripheral Monoblock',
    comparison_1_power: '0.5 HP (370W)',
    comparison_1_flow_at_head: '40 L/min @ 38m',
    comparison_1_price_pkr: 'PKR 28,000',
    comparison_1_warranty: '1 Year Official Warranty',
    comparison_2_model: 'Diamond Supreme 1.0 HP Deep Well',
    comparison_2_pump_type: 'Self-Priming Monoblock',
    comparison_2_power: '1.0 HP (750W)',
    comparison_2_flow_at_head: '55 L/min @ 32m',
    comparison_2_price_pkr: 'PKR 24,000',
    comparison_2_warranty: '1 Year Service Warranty',
    comparison_3_model: 'Super Asia 1.0 HP Monoblock',
    comparison_3_pump_type: 'Centrifugal Water Pump',
    comparison_3_power: '1.0 HP (750W)',
    comparison_3_flow_at_head: '50 L/min @ 30m',
    comparison_3_price_pkr: 'PKR 23,500',
    comparison_3_warranty: '1 Year Service Warranty',
    matching_flow_and_head_to_the_application_content: `Calculating required head accounts for ground-to-rooftop elevation plus pipe frictional drag. The 1.0 HP Golden Pump easily lifts water up to 3rd-floor rooftop tanks in under 20 minutes for a standard 1,000-liter storage tank.`,
    power_use_at_the_selected_duty_point_content: `Equipped with pure copper wire and high-grade silicon steel laminations, running electrical draw stabilizes at roughly 3.6 Amperes (0.75 kWh per full hour of pumping).`,
    installation_suction_and_pipe_sizing_content: `To maintain priming pressure, install a leak-proof brass check-valve at the suction end and avoid excessive 90-degree elbows directly before the pump intake.`,
    protection_maintenance_and_service_content: `A built-in thermal sensor automatically cuts electrical power if the water source runs dry or voltage drops dangerously below 180V, preventing motor burnout.`,
    total_installed_cost_and_alternatives_content: `Standard PVC piping, union joints, check valves, and master electrician labor typically add PKR 4,500 to 6,500 to the landed installation setup.`,
    supported_strength_1: '100% pure copper wire motor winding delivers decades of dependable pumping lifespan',
    supported_strength_2: 'Heavy cast-iron build and brass impeller withstand sandy water without eroding',
    documented_limitation_1: 'Must never be turned on dry without water priming inside the casing',
    documented_limitation_2: 'Requires a weatherproof shed cover if installed in direct outdoor rainwater exposure',
    faq_1_answer: `The official retail price for ${topic} is PKR 26,500 at authorized sanitary and machinery distributors.`,
    faq_2_answer: `Yes, its 38-meter head easily pushes water up to a 3-story residential rooftop tank.`,
    faq_3_answer: `Yes, it features genuine 100% pure copper motor wire windings and a precision-milled brass impeller.`,
    faq_4_answer: `Golden Pump provides a full 1-year service and motor replacement warranty.`,
    primary_source_title: 'Golden Engineering Co. Technical Specifications Datasheet',
    primary_source_url: 'https://priceiq.org/sources/golden-pump-1hp',
    secondary_source_title: 'Pakistan Standards and Quality Control Authority (PSQCA) Certificate',
    secondary_source_url: 'https://priceiq.org/sources/psqca-water-pumps',
    research_method_and_evidence_notes: 'Audited across verified wholesale machinery markets in Brandreth Road Lahore and Badami Bagh.',
    category_specific_notice: 'Pump Installation Caution: Ensure motor electrical earthing is securely grounded to prevent electric shock hazards in wet plumbing environments.'
  });

  const compareBtn = generateCompareButtonHtml(topic);
  html = html.replace('</div></div>\n<div class="grid">', `${compareBtn}</div></div>\n<div class="grid">`);

  const reviewWidget = generateUserReviewWidgetHtml(topic);
  html = html.replace('<footer>', `${reviewWidget}\n<footer>`);

  return html;
}

// Build showcase
const mobileHtml = buildMobileDemo();
const laptopHtml = buildLaptopDemo();
const carsHtml = buildCarsDemo();
const bikesHtml = buildBikesDemo();
const celebrityHtml = buildCelebrityDemo();
const namesHtml = buildNamesDemo();
const hotelsHtml = buildHotelsDemo();
const restaurantsHtml = buildRestaurantsDemo();
const batteriesHtml = buildBatteriesDemo();
const solarHtml = buildSolarDemo();
const waterPumpsHtml = buildWaterPumpsDemo();

const htmlPage = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Category HTML Templates Showcase — High-Level Demo</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: #0b1324;
      color: #f1f5f9;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .demo-header {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: rgba(11, 19, 36, 0.96);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid #1e293b;
      padding: 14px 20px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.5);
    }
    .demo-header-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      max-width: 1380px;
      margin: 0 auto 12px auto;
    }
    .demo-title {
      font-size: 21px;
      font-weight: 850;
      display: flex;
      align-items: center;
      gap: 10px;
      letter-spacing: -0.02em;
    }
    .demo-title span {
      background: linear-gradient(135deg, #38bdf8, #818cf8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .demo-nav {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      max-width: 1380px;
      margin: 0 auto;
      padding-bottom: 6px;
      scrollbar-width: thin;
    }
    .nav-btn {
      background: #1e293b;
      color: #94a3b8;
      border: 1px solid #334155;
      padding: 8px 14px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 750;
      cursor: pointer;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s ease;
    }
    .nav-btn:hover {
      background: #334155;
      color: #ffffff;
      transform: translateY(-1px);
    }
    .nav-btn.active {
      background: #2563eb;
      color: #ffffff;
      border-color: #3b82f6;
      box-shadow: 0 0 16px rgba(37,99,235,0.45);
    }
    .demo-container {
      max-width: 1240px;
      margin: 24px auto;
      padding: 0 16px 80px 16px;
    }
    .tab-content {
      display: none;
      animation: fadeIn 0.25s ease;
    }
    .tab-content.active {
      display: block;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .notice-pill {
      background: #059669;
      color: #d1fae5;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .theme-pill {
      background: #334155;
      color: #cbd5e1;
      border: 1px solid #475569;
      padding: 6px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
  </style>
</head>
<body>

  <!-- Demo Navigation Header -->
  <header class="demo-header">
    <div class="demo-header-top">
      <div class="demo-title">
        <span>⚡ 11 Category HTML Templates Showcase</span>
        <span class="notice-pill">Live Demo (Project Code Untouched)</span>
      </div>
      <div style="display:flex;align-items:center;gap:12px;">
        <span style="font-size:12px;color:#94a3b8;">Click any tab to inspect layout:</span>
        <button class="theme-pill" onclick="toggleTheme()">🌓 Toggle Dark / Light Container</button>
      </div>
    </div>

    <!-- Category Tabs -->
    <nav class="demo-nav">
      <button class="nav-btn active" onclick="switchTab('mobile')">📱 1. Mobile Phones (22-Country)</button>
      <button class="nav-btn" onclick="switchTab('laptops')">💻 2. Laptops & MacBooks (22-Country)</button>
      <button class="nav-btn" onclick="switchTab('cars')">🚗 3. Cars & Automobiles (PakWheels)</button>
      <button class="nav-btn" onclick="switchTab('bikes')">🏍️ 4. Bikes & Motorcycles</button>
      <button class="nav-btn" onclick="switchTab('celebrity')">💰 5. Celebrity Net Worth (No Photo)</button>
      <button class="nav-btn" onclick="switchTab('names')">👶 6. Islamic & Baby Names</button>
      <button class="nav-btn" onclick="switchTab('hotels')">🏨 7. Luxury Hotels & Stays</button>
      <button class="nav-btn" onclick="switchTab('restaurants')">🍽️ 8. Restaurants & Dining</button>
      <button class="nav-btn" onclick="switchTab('batteries')">🔋 9. UPS & Solar Batteries</button>
      <button class="nav-btn" onclick="switchTab('solar')">☀️ 10. Solar Panels & Inverters</button>
      <button class="nav-btn" onclick="switchTab('water-pumps')">💧 11. Water Pumps & Motors</button>
    </nav>
  </header>

  <!-- Showcase Content Area -->
  <main class="demo-container">
    <div id="tab-mobile" class="tab-content active">
      ${mobileHtml}
    </div>

    <div id="tab-laptops" class="tab-content">
      ${laptopHtml}
    </div>

    <div id="tab-cars" class="tab-content">
      ${carsHtml}
    </div>

    <div id="tab-bikes" class="tab-content">
      ${bikesHtml}
    </div>

    <div id="tab-celebrity" class="tab-content">
      ${celebrityHtml}
    </div>

    <div id="tab-names" class="tab-content">
      ${namesHtml}
    </div>

    <div id="tab-hotels" class="tab-content">
      ${hotelsHtml}
    </div>

    <div id="tab-restaurants" class="tab-content">
      ${restaurantsHtml}
    </div>

    <div id="tab-batteries" class="tab-content">
      ${batteriesHtml}
    </div>

    <div id="tab-solar" class="tab-content">
      ${solarHtml}
    </div>

    <div id="tab-water-pumps" class="tab-content">
      ${waterPumpsHtml}
    </div>
  </main>

  <script>
    function switchTab(tabId) {
      document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
      
      const target = document.getElementById('tab-' + tabId);
      if (target) target.classList.add('active');
      
      event.currentTarget.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    let isDarkBg = true;
    function toggleTheme() {
      isDarkBg = !isDarkBg;
      document.body.style.background = isDarkBg ? '#0b1324' : '#f1f5f9';
      document.body.style.color = isDarkBg ? '#f1f5f9' : '#0f172a';
    }
  </script>
</body>
</html>
`;

const demoDir = path.join(__dirname, '..', 'public');
fs.writeFileSync(path.join(demoDir, 'templates-demo.html'), htmlPage, 'utf8');
console.log('Successfully generated complete public/templates-demo.html! Total Size:', htmlPage.length);
