const fs = require('fs');
const path = require('path');

const mobilePath = path.join(__dirname, '..', 'templates', '01-mobile-phones.html');
const laptopPath = path.join(__dirname, '..', 'templates', '02-laptops-macbooks.html');

// 1. Mobile Top Summary Box HTML
const mobileTopSection = `
<!-- 📱 WHATMOBILE / GSMARENA STYLE TOP KEY FEATURE SUMMARY BOX (EXACT USER SPECIFICATION) -->
<section class="device-summary-hero-card" style="margin:24px 0 28px; background:linear-gradient(135deg, #1e293b 0%, #0f172a 100%); color:#ffffff; border-radius:20px; padding:24px; box-shadow:0 10px 25px -5px rgba(15,23,42,0.3); border:1px solid #334155;">
  <!-- Title & Subtitle -->
  <div style="margin-bottom:20px; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:14px;">
    <h1 style="font-size:clamp(26px, 3.5vw, 36px); font-weight:800; margin:0 0 6px 0; color:#ffffff; letter-spacing:-0.03em;">{{listing_name}}</h1>
    <p style="font-size:14px; color:#cbd5e1; margin:0; line-height:1.5;">It is powered by the {{chipset}} with a {{refresh_rate}} {{panel_type}} display.</p>
  </div>

  <!-- Main Grid: Left Photos + Right 8 Key Feature Tiles -->
  <div style="display:grid; grid-template-columns:auto 1fr; gap:24px; align-items:start;" class="summary-body-grid">
    <!-- Left Photo Gallery with Front / Back Thumbnails -->
    <div style="display:flex; gap:12px; align-items:flex-start;" class="device-gallery-col">
      <div style="width:145px; height:230px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.15); border-radius:14px; overflow:hidden; display:flex; align-items:center; justify-content:center; padding:8px;">
        <img id="main-mobile-img" src="assets/phone.png" alt="{{listing_name}} Front and Back View" style="max-width:100%; max-height:100%; object-fit:contain; transition:all 0.3s ease;" />
      </div>
      <!-- Front / Back / Side Thumbnails Strip -->
      <div style="display:flex; flex-direction:column; gap:8px;" class="thumb-strip">
        <button type="button" onclick="document.getElementById('main-mobile-img').src='assets/phone.png';document.getElementById('main-mobile-img').style.transform='none'" style="width:48px; height:64px; border-radius:8px; border:2px solid #38bdf8; background:rgba(255,255,255,0.08); padding:2px; cursor:pointer; overflow:hidden;" title="Front View">
          <img src="assets/phone.png" alt="Front View" style="width:100%; height:100%; object-fit:contain;" />
        </button>
        <button type="button" onclick="document.getElementById('main-mobile-img').src='assets/phone.png';document.getElementById('main-mobile-img').style.transform='scaleX(-1)'" style="width:48px; height:64px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.08); padding:2px; cursor:pointer; overflow:hidden;" title="Back View">
          <img src="assets/phone.png" alt="Back View" style="width:100%; height:100%; object-fit:contain; transform:scaleX(-1);" />
        </button>
        <button type="button" onclick="document.getElementById('main-mobile-img').src='assets/phone.png';document.getElementById('main-mobile-img').style.transform='rotate(5deg)'" style="width:48px; height:64px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.08); padding:2px; cursor:pointer; overflow:hidden;" title="Color Edition">
          <img src="assets/phone.png" alt="Edition" style="width:100%; height:100%; object-fit:contain; filter:hue-rotate(60deg);" />
        </button>
      </div>
    </div>

    <!-- Right 8 Key Feature Spec Cards (3-Column Layout) -->
    <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:12px;" class="tiles-grid">
      <!-- 1. Screen -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>👆</span> Screen:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{display_size}}, {{resolution}} Pixel, {{panel_type}}, {{refresh_rate}}
        </div>
      </div>

      <!-- 2. Chipset -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>🔲</span> Chipset:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{chipset}}
        </div>
      </div>

      <!-- 3. Thickness -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>〰</span> Thickness:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{dimensions}}
        </div>
      </div>

      <!-- 4. SIM Card Type -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>📱</span> SIM Card Type:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{sim_and_esim}}
        </div>
      </div>

      <!-- 5. RAM and Storage -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>💾</span> RAM and Storage:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{ram}}, {{storage}}
        </div>
      </div>

      <!-- 6. Battery -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>🔋</span> Battery:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{battery_capacity_mah}}, {{wired_charging_w}}
        </div>
      </div>

      <!-- 7. Main Camera -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>📷</span> Main Camera:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{rear_camera_setup}}
        </div>
      </div>

      <!-- 8. OS Version -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>⚙️</span> OS Version:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{operating_system}}
        </div>
      </div>
    </div>
  </div>

  <!-- Bottom Row: Rating + Pros (Green) + Cons (Red) -->
  <div style="margin-top:20px; display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; align-items:stretch;" class="summary-bottom-row">
    <!-- Rating Block -->
    <div style="background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); border-radius:12px; padding:14px 18px; display:flex; align-items:center; gap:16px;">
      <div>
        <div style="font-size:32px; font-weight:900; line-height:1; color:#ffffff;">4.8</div>
        <div style="font-size:10px; color:#94a3b8; text-transform:uppercase; font-weight:700; margin-top:4px;">out of 5</div>
      </div>
      <div style="flex:1;">
        <div style="display:flex; flex-direction:column; gap:2px; font-size:10px; color:#facc15;">
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★★★</span><span style="flex:1; height:4px; background:rgba(255,255,255,0.15); border-radius:2px; overflow:hidden;"><span style="display:block; width:88%; height:100%; background:#facc15;"></span></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★★☆</span><span style="flex:1; height:4px; background:rgba(255,255,255,0.15); border-radius:2px; overflow:hidden;"><span style="display:block; width:12%; height:100%; background:#facc15;"></span></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★☆☆</span><span style="flex:1; height:4px; background:rgba(255,255,255,0.15); border-radius:2px; overflow:hidden;"><span style="display:block; width:0%; height:100%; background:#facc15;"></span></span></div>
        </div>
        <div style="font-size:11px; color:#94a3b8; margin-top:6px; font-weight:600;">28 Verified Reviews</div>
      </div>
    </div>

    <!-- Green Box (Highlights / Pros) -->
    <div style="background:rgba(34,197,94,0.08); border:1.5px solid #22c55e; border-radius:12px; padding:14px 18px;">
      <div style="font-size:11px; font-weight:800; color:#4ade80; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:6px;">
        Key Highlights &amp; Pros
      </div>
      <ul style="margin:0; padding-left:16px; font-size:12px; color:#f0fdf4; line-height:1.6;">
        <li>{{key_point_1}}</li>
        <li>{{key_point_2}}</li>
        <li>Smooth 120Hz Refresh Rate</li>
        <li>PTA Approved Local Warranty</li>
      </ul>
    </div>

    <!-- Red Box (Caveats / Cons) -->
    <div style="background:rgba(239,68,68,0.08); border:1.5px solid #ef4444; border-radius:12px; padding:14px 18px;">
      <div style="font-size:11px; font-weight:800; color:#f87171; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:6px;">
        Keep In Mind
      </div>
      <ul style="margin:0; padding-left:16px; font-size:12px; color:#fef2f2; line-height:1.6;">
        <li>{{limitation_1}}</li>
        <li>{{limitation_2}}</li>
        <li>Standard retail charger sold separately in some boxes</li>
      </ul>
    </div>
  </div>
</section>

<!-- Quick Section Tabs (Technical Specs, Opinions, Photos) -->
<div style="display:flex; gap:10px; margin:0 0 24px 0; flex-wrap:wrap;">
  <a href="#specifications" style="background:#0f172a; color:#ffffff; padding:9px 20px; border-radius:30px; font-size:13px; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:6px;">Technical Specs</a>
  <a href="#user-reviews-ratings" style="background:#f1f5f9; color:#334155; padding:9px 20px; border-radius:30px; font-size:13px; font-weight:700; text-decoration:none; border:1px solid #cbd5e1;">Opinions (28)</a>
  <a href="#specifications" style="background:#f1f5f9; color:#334155; padding:9px 20px; border-radius:30px; font-size:13px; font-weight:700; text-decoration:none; border:1px solid #cbd5e1;">Photos &amp; Views</a>
</div>
`;

// 2. Laptop Top Summary Box HTML
const laptopTopSection = `
<!-- 💻 WHATMOBILE / GSMARENA STYLE TOP KEY FEATURE SUMMARY BOX (EXACT USER SPECIFICATION) -->
<section class="device-summary-hero-card" style="margin:24px 0 28px; background:linear-gradient(135deg, #1e293b 0%, #0f172a 100%); color:#ffffff; border-radius:20px; padding:24px; box-shadow:0 10px 25px -5px rgba(15,23,42,0.3); border:1px solid #334155;">
  <!-- Title & Subtitle -->
  <div style="margin-bottom:20px; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:14px;">
    <h1 style="font-size:clamp(26px, 3.5vw, 36px); font-weight:800; margin:0 0 6px 0; color:#ffffff; letter-spacing:-0.03em;">{{listing_name}}</h1>
    <p style="font-size:14px; color:#cbd5e1; margin:0; line-height:1.5;">Powered by {{processor_model}} with {{display_size}} {{panel_type}} display.</p>
  </div>

  <!-- Main Grid: Left Photos + Right 8 Key Feature Tiles -->
  <div style="display:grid; grid-template-columns:auto 1fr; gap:24px; align-items:start;" class="summary-body-grid">
    <!-- Left Photo Gallery with Front / Keyboard / Closed Lid Thumbnails -->
    <div style="display:flex; gap:12px; align-items:flex-start;" class="device-gallery-col">
      <div style="width:160px; height:230px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.15); border-radius:14px; overflow:hidden; display:flex; align-items:center; justify-content:center; padding:8px;">
        <img id="main-laptop-img" src="assets/laptop.png" alt="{{listing_name}} Front and Profile View" style="max-width:100%; max-height:100%; object-fit:contain; transition:all 0.3s ease;" />
      </div>
      <!-- Thumbnails Strip -->
      <div style="display:flex; flex-direction:column; gap:8px;" class="thumb-strip">
        <button type="button" onclick="document.getElementById('main-laptop-img').src='assets/laptop.png';document.getElementById('main-laptop-img').style.transform='none'" style="width:48px; height:64px; border-radius:8px; border:2px solid #38bdf8; background:rgba(255,255,255,0.08); padding:2px; cursor:pointer; overflow:hidden;" title="Front Display">
          <img src="assets/laptop.png" alt="Front Display" style="width:100%; height:100%; object-fit:contain;" />
        </button>
        <button type="button" onclick="document.getElementById('main-laptop-img').src='assets/laptop.png';document.getElementById('main-laptop-img').style.transform='scaleX(-1)'" style="width:48px; height:64px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.08); padding:2px; cursor:pointer; overflow:hidden;" title="Keyboard Profile">
          <img src="assets/laptop.png" alt="Profile" style="width:100%; height:100%; object-fit:contain; transform:scaleX(-1);" />
        </button>
        <button type="button" onclick="document.getElementById('main-laptop-img').src='assets/laptop.png';document.getElementById('main-laptop-img').style.transform='rotate(5deg)'" style="width:48px; height:64px; border-radius:8px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.08); padding:2px; cursor:pointer; overflow:hidden;" title="Closed Lid">
          <img src="assets/laptop.png" alt="Lid" style="width:100%; height:100%; object-fit:contain; filter:brightness(0.9);" />
        </button>
      </div>
    </div>

    <!-- Right 8 Key Feature Spec Cards (3-Column Layout) -->
    <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:12px;" class="tiles-grid">
      <!-- 1. Display Screen -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>🖥️</span> Display Screen:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{display_size}}, {{resolution}}, {{panel_type}}, {{refresh_rate}}
        </div>
      </div>

      <!-- 2. Processor -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>🔲</span> Processor:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{processor_model}} ({{generation}})
        </div>
      </div>

      <!-- 3. Dedicated GPU -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>🎮</span> GPU Graphics:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{dedicated_gpu_and_vram}}
        </div>
      </div>

      <!-- 4. RAM Installed -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>💾</span> RAM Installed:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{installed_ram}} ({{ram_type}})
        </div>
      </div>

      <!-- 5. SSD Storage -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>⚡</span> SSD Storage:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{ssd_capacity}} ({{ssd_interface}})
        </div>
      </div>

      <!-- 6. Battery & Adapter -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>🔋</span> Battery &amp; Power:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{battery_capacity_wh}}, {{adapter_wattage}}
        </div>
      </div>

      <!-- 7. Weight & Chassis -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>⚖️</span> Weight &amp; Chassis:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{weight_kg}}, {{chassis_material}}
        </div>
      </div>

      <!-- 8. Operating System -->
      <div style="background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:12px 14px;">
        <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; display:flex; align-items:center; gap:5px;">
          <span>⚙️</span> OS Version:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:4px; line-height:1.4;">
          {{operating_system}}
        </div>
      </div>
    </div>
  </div>

  <!-- Bottom Row: Rating + Pros (Green) + Cons (Red) -->
  <div style="margin-top:20px; display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; align-items:stretch;" class="summary-bottom-row">
    <!-- Rating Block -->
    <div style="background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); border-radius:12px; padding:14px 18px; display:flex; align-items:center; gap:16px;">
      <div>
        <div style="font-size:32px; font-weight:900; line-height:1; color:#ffffff;">4.9</div>
        <div style="font-size:10px; color:#94a3b8; text-transform:uppercase; font-weight:700; margin-top:4px;">out of 5</div>
      </div>
      <div style="flex:1;">
        <div style="display:flex; flex-direction:column; gap:2px; font-size:10px; color:#facc15;">
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★★★</span><span style="flex:1; height:4px; background:rgba(255,255,255,0.15); border-radius:2px; overflow:hidden;"><span style="display:block; width:92%; height:100%; background:#facc15;"></span></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★★☆</span><span style="flex:1; height:4px; background:rgba(255,255,255,0.15); border-radius:2px; overflow:hidden;"><span style="display:block; width:8%; height:100%; background:#facc15;"></span></span></div>
        </div>
        <div style="font-size:11px; color:#94a3b8; margin-top:6px; font-weight:600;">19 Verified Reviews</div>
      </div>
    </div>

    <!-- Green Box (Highlights / Pros) -->
    <div style="background:rgba(34,197,94,0.08); border:1.5px solid #22c55e; border-radius:12px; padding:14px 18px;">
      <div style="font-size:11px; font-weight:800; color:#4ade80; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:6px;">
        Key Highlights &amp; Pros
      </div>
      <ul style="margin:0; padding-left:16px; font-size:12px; color:#f0fdf4; line-height:1.6;">
        <li>{{key_point_1}}</li>
        <li>{{key_point_2}}</li>
        <li>High-resolution Color-Accurate Panel</li>
        <li>All-day Efficient Battery Life</li>
      </ul>
    </div>

    <!-- Red Box (Caveats / Cons) -->
    <div style="background:rgba(239,68,68,0.08); border:1.5px solid #ef4444; border-radius:12px; padding:14px 18px;">
      <div style="font-size:11px; font-weight:800; color:#f87171; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:6px;">
        Keep In Mind
      </div>
      <ul style="margin:0; padding-left:16px; font-size:12px; color:#fef2f2; line-height:1.6;">
        <li>{{limitation_1}}</li>
        <li>{{limitation_2}}</li>
        <li>Premium pricing for top-tier storage variants</li>
      </ul>
    </div>
  </div>
</section>

<!-- Quick Section Tabs (Technical Specs, Opinions, Photos) -->
<div style="display:flex; gap:10px; margin:0 0 24px 0; flex-wrap:wrap;">
  <a href="#specifications" style="background:#0f172a; color:#ffffff; padding:9px 20px; border-radius:30px; font-size:13px; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:6px;">Technical Specs</a>
  <a href="#user-reviews-ratings" style="background:#f1f5f9; color:#334155; padding:9px 20px; border-radius:30px; font-size:13px; font-weight:700; text-decoration:none; border:1px solid #cbd5e1;">Opinions (19)</a>
  <a href="#specifications" style="background:#f1f5f9; color:#334155; padding:9px 20px; border-radius:30px; font-size:13px; font-weight:700; text-decoration:none; border:1px solid #cbd5e1;">Photos &amp; Views</a>
</div>
`;

// Responsive CSS for the summary box
const responsiveCss = `
@media (max-width: 900px) {
  .summary-body-grid { grid-template-columns: 1fr !important; }
  .device-gallery-col { justify-content: center; margin-bottom: 14px; }
  .tiles-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
  .summary-bottom-row { grid-template-columns: 1fr !important; }
}
@media (max-width: 580px) {
  .tiles-grid { grid-template-columns: 1fr !important; }
}
`;

function updateTemplate(filePath, newTopSection) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Add responsive CSS to <style> if not present
  if (!content.includes('.device-summary-hero-card')) {
    content = content.replace('</style>', `${responsiveCss}\n</style>`);
  }

  // Replace <section class="hero"...> with newTopSection
  const heroStart = content.indexOf('<section class="hero"');
  if (heroStart !== -1) {
    const heroEnd = content.indexOf('</section>', heroStart) + 10;
    content = content.slice(0, heroStart) + newTopSection + content.slice(heroEnd);
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully updated:', filePath, 'New Size:', content.length);
}

updateTemplate(mobilePath, mobileTopSection);
updateTemplate(laptopPath, laptopTopSection);
console.log('Mobile and Laptop top sections updated matching user screenshot!');
