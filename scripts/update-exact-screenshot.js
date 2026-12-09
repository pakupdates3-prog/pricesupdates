const fs = require('fs');
const path = require('path');

const mobilePath = path.join(__dirname, '..', 'templates', '01-mobile-phones.html');
const laptopPath = path.join(__dirname, '..', 'templates', '02-laptops-macbooks.html');

// 1. Mobile Top Summary Box HTML - Exact styling and fields matching uploaded screenshot
const mobileTopSection = `
<!-- 📱 WHATMOBILE / GSMARENA EXACT KEY FEATURE SUMMARY BOX -->
<section class="device-summary-hero-card" style="margin:20px 0 24px; background:#48352b; color:#ffffff; border-radius:16px; padding:24px 28px; box-shadow:0 8px 24px rgba(0,0,0,0.18); font-family:Inter,system-ui,-apple-system,sans-serif;">
  <!-- Title & Subtitle -->
  <div style="margin-bottom:18px;">
    <h1 style="font-size:32px; font-weight:800; margin:0 0 4px 0; color:#ffffff; letter-spacing:-0.02em; line-height:1.15;">{{listing_name}}</h1>
    <p style="font-size:13.5px; color:#e3d7cf; margin:0; line-height:1.5;">It is powered by the {{chipset}} with a {{refresh_rate}} {{panel_type}} display.</p>
  </div>

  <!-- Body: Left Product Views + Right 8 Key Feature Tiles -->
  <div style="display:grid; grid-template-columns:auto 1fr; gap:26px; align-items:start;" class="summary-body-grid">
    <!-- Left Photo Gallery with Front / Back Thumbnails -->
    <div style="display:flex; gap:12px; align-items:flex-start;" class="device-gallery-col">
      <div style="width:145px; height:245px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); border-radius:12px; overflow:hidden; display:flex; align-items:center; justify-content:center; padding:6px;">
        <img id="main-mobile-img" src="assets/phone.png" alt="{{listing_name}} Front and Back View" style="max-width:100%; max-height:100%; object-fit:contain; transition:all 0.25s ease;" />
      </div>
      <!-- Front / Back / Side Thumbnails Strip -->
      <div style="display:flex; flex-direction:column; gap:8px;" class="thumb-strip">
        <button type="button" onclick="document.getElementById('main-mobile-img').src='assets/phone.png';document.getElementById('main-mobile-img').style.transform='none'" style="width:46px; height:64px; border-radius:6px; border:2px solid #ffffff; background:rgba(255,255,255,0.12); padding:2px; cursor:pointer; overflow:hidden;" title="Front View">
          <img src="assets/phone.png" alt="Front View" style="width:100%; height:100%; object-fit:contain;" />
        </button>
        <button type="button" onclick="document.getElementById('main-mobile-img').src='assets/phone.png';document.getElementById('main-mobile-img').style.transform='scaleX(-1)'" style="width:46px; height:64px; border-radius:6px; border:1px solid rgba(255,255,255,0.25); background:rgba(255,255,255,0.08); padding:2px; cursor:pointer; overflow:hidden;" title="Back View">
          <img src="assets/phone.png" alt="Back View" style="width:100%; height:100%; object-fit:contain; transform:scaleX(-1);" />
        </button>
        <button type="button" onclick="document.getElementById('main-mobile-img').src='assets/phone.png';document.getElementById('main-mobile-img').style.transform='rotate(5deg)'" style="width:46px; height:64px; border-radius:6px; border:1px solid rgba(255,255,255,0.25); background:rgba(255,255,255,0.08); padding:2px; cursor:pointer; overflow:hidden;" title="Color Profile">
          <img src="assets/phone.png" alt="Edition" style="width:100%; height:100%; object-fit:contain; filter:hue-rotate(60deg);" />
        </button>
      </div>
    </div>

    <!-- Right 8 Key Feature Spec Cards (3-Column Layout Matching Screenshot) -->
    <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:12px;" class="tiles-grid">
      <!-- 1. Screen -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>👆</span> Screen:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{display_size}}, {{resolution}} Pixel, {{panel_type}}, {{refresh_rate}}
        </div>
      </div>

      <!-- 2. Chipset -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>🔲</span> Chipset:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{chipset}}
        </div>
      </div>

      <!-- 3. Thickness -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>〰</span> Thickness:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{dimensions}}
        </div>
      </div>

      <!-- 4. SIM Card Type -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>📱</span> SIM Card Type:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{sim_and_esim}}
        </div>
      </div>

      <!-- 5. RAM and Storage -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>💾</span> RAM and Storage:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{ram}}, {{storage}}
        </div>
      </div>

      <!-- 6. Battery -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>🔋</span> Battery:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{battery_capacity_mah}}, {{wired_charging_w}}
        </div>
      </div>

      <!-- 7. Main Camera -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>📷</span> Main Camera:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{rear_camera_setup}}
        </div>
      </div>

      <!-- 8. OS Version -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>⚙️</span> OS Version:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{operating_system}}
        </div>
      </div>
    </div>
  </div>

  <!-- Bottom Row: Rating + Pros (Green) + Cons (Red) -->
  <div style="margin-top:20px; display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; align-items:stretch;" class="summary-bottom-row">
    <!-- Rating Block -->
    <div style="background:rgba(255,255,255,0.06); border-radius:8px; padding:14px 18px; display:flex; align-items:center; gap:16px;">
      <div>
        <div style="font-size:38px; font-weight:900; line-height:1; color:#ffffff;">0.0</div>
        <div style="font-size:10px; color:#c7b8ad; text-transform:uppercase; font-weight:700; margin-top:4px;">out of 5</div>
      </div>
      <div style="flex:1;">
        <div style="display:flex; flex-direction:column; gap:2px; font-size:10px; color:#c7b8ad;">
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★★★</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px;"></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★★☆</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px;"></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★☆☆</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px;"></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★★☆☆☆</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px;"></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★☆☆☆☆</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px;"></span></div>
        </div>
        <div style="font-size:11px; color:#c7b8ad; margin-top:4px; font-weight:600;">0 Reviews</div>
      </div>
    </div>

    <!-- Green Box (Highlights / Pros) -->
    <div style="background:rgba(34,197,94,0.06); border:1.5px solid #22c55e; border-radius:8px; padding:12px 16px;">
      <div style="font-size:12px; color:#f0fdf4; line-height:1.6; font-weight:600;">
        <div>MicroSD support</div>
        <div>Fast Charging</div>
        <div>High Refresh Rate</div>
        <div>Headphone jack</div>
      </div>
    </div>

    <!-- Red Box (Caveats / Cons) -->
    <div style="background:rgba(239,68,68,0.06); border:1.5px solid #ef4444; border-radius:8px; padding:12px 16px;">
      <div style="font-size:12px; color:#fef2f2; line-height:1.6; font-weight:600;">
        <div>USB Type-C</div>
        <div>Heavy weight</div>
      </div>
    </div>
  </div>
</section>

<!-- Quick Navigation Pills (Matching Screenshot) -->
<div style="display:flex; gap:10px; margin:0 0 24px 0; flex-wrap:wrap; align-items:center;">
  <a href="#specifications" style="background:#2b1f1a; color:#ffffff; padding:8px 18px; border-radius:24px; font-size:13px; font-weight:700; text-decoration:none;">Technical Specs</a>
  <a href="#user-reviews-ratings" style="background:#ffffff; color:#2b1f1a; padding:8px 18px; border-radius:24px; font-size:13px; font-weight:700; text-decoration:none; border:1px solid #d1d5db;">Opinions 0</a>
  <a href="#specifications" style="background:#ffffff; color:#2b1f1a; padding:8px 18px; border-radius:24px; font-size:13px; font-weight:700; text-decoration:none; border:1px solid #d1d5db;">Photos</a>
  <a href="/compare?model={{listing_name}}" style="background:#2563eb; color:#ffffff; padding:8px 18px; border-radius:24px; font-size:13px; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:6px;">⚡ Compare Model</a>
</div>
`;

// 2. Laptop Top Summary Box HTML - Exact styling and fields matching user prompt
const laptopTopSection = `
<!-- 💻 WHATMOBILE / GSMARENA EXACT KEY FEATURE SUMMARY BOX -->
<section class="device-summary-hero-card" style="margin:20px 0 24px; background:#48352b; color:#ffffff; border-radius:16px; padding:24px 28px; box-shadow:0 8px 24px rgba(0,0,0,0.18); font-family:Inter,system-ui,-apple-system,sans-serif;">
  <!-- Title & Subtitle -->
  <div style="margin-bottom:18px;">
    <h1 style="font-size:32px; font-weight:800; margin:0 0 4px 0; color:#ffffff; letter-spacing:-0.02em; line-height:1.15;">{{listing_name}}</h1>
    <p style="font-size:13.5px; color:#e3d7cf; margin:0; line-height:1.5;">Powered by {{processor_model}} with {{display_size}} {{refresh_rate}} display.</p>
  </div>

  <!-- Body: Left Product Views + Right 8 Key Feature Tiles -->
  <div style="display:grid; grid-template-columns:auto 1fr; gap:26px; align-items:start;" class="summary-body-grid">
    <!-- Left Photo Gallery with Front / Keyboard / Lid Thumbnails -->
    <div style="display:flex; gap:12px; align-items:flex-start;" class="device-gallery-col">
      <div style="width:160px; height:245px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); border-radius:12px; overflow:hidden; display:flex; align-items:center; justify-content:center; padding:6px;">
        <img id="main-laptop-img" src="assets/laptop.png" alt="{{listing_name}} Front and Profile View" style="max-width:100%; max-height:100%; object-fit:contain; transition:all 0.25s ease;" />
      </div>
      <!-- Thumbnails Strip -->
      <div style="display:flex; flex-direction:column; gap:8px;" class="thumb-strip">
        <button type="button" onclick="document.getElementById('main-laptop-img').src='assets/laptop.png';document.getElementById('main-laptop-img').style.transform='none'" style="width:46px; height:64px; border-radius:6px; border:2px solid #ffffff; background:rgba(255,255,255,0.12); padding:2px; cursor:pointer; overflow:hidden;" title="Front Display">
          <img src="assets/laptop.png" alt="Front Display" style="width:100%; height:100%; object-fit:contain;" />
        </button>
        <button type="button" onclick="document.getElementById('main-laptop-img').src='assets/laptop.png';document.getElementById('main-laptop-img').style.transform='scaleX(-1)'" style="width:46px; height:64px; border-radius:6px; border:1px solid rgba(255,255,255,0.25); background:rgba(255,255,255,0.08); padding:2px; cursor:pointer; overflow:hidden;" title="Keyboard Profile">
          <img src="assets/laptop.png" alt="Profile" style="width:100%; height:100%; object-fit:contain; transform:scaleX(-1);" />
        </button>
        <button type="button" onclick="document.getElementById('main-laptop-img').src='assets/laptop.png';document.getElementById('main-laptop-img').style.transform='rotate(5deg)'" style="width:46px; height:64px; border-radius:6px; border:1px solid rgba(255,255,255,0.25); background:rgba(255,255,255,0.08); padding:2px; cursor:pointer; overflow:hidden;" title="Closed Lid">
          <img src="assets/laptop.png" alt="Lid" style="width:100%; height:100%; object-fit:contain; filter:brightness(0.9);" />
        </button>
      </div>
    </div>

    <!-- Right 8 Key Feature Spec Cards (User's Exact Specification) -->
    <div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:12px;" class="tiles-grid">
      <!-- 1. Display Screen -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>🖥️</span> Display Screen:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{display_size}}, {{refresh_rate}}
        </div>
      </div>

      <!-- 2. Processor -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>🔲</span> Processor:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{processor_model}}
        </div>
      </div>

      <!-- 3. GPU Graphics -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>🎮</span> GPU Graphics:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{dedicated_gpu_and_vram}}
        </div>
      </div>

      <!-- 4. RAM Installed -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>💾</span> RAM Installed:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{installed_ram}}
        </div>
      </div>

      <!-- 5. SSD Storage -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>⚡</span> SSD Storage:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{ssd_capacity}}
        </div>
      </div>

      <!-- 6. Battery & Power -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>🔋</span> Battery &amp; Power:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{battery_capacity_wh}}, {{adapter_wattage}}
        </div>
      </div>

      <!-- 7. OS Version -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>⚙️</span> OS Version:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{operating_system}}
        </div>
      </div>

      <!-- 8. Weight & Thickness -->
      <div style="background:rgba(255,255,255,0.08); border-radius:8px; padding:10px 14px;">
        <div style="font-size:11.5px; font-weight:700; color:#d6c7bc; display:flex; align-items:center; gap:6px;">
          <span>〰</span> Weight &amp; Build:
        </div>
        <div style="font-size:13px; font-weight:700; color:#ffffff; margin-top:3px; line-height:1.4;">
          {{weight_kg}}, {{chassis_material}}
        </div>
      </div>
    </div>
  </div>

  <!-- Bottom Row: Rating + Pros (Green) + Cons (Red) -->
  <div style="margin-top:20px; display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; align-items:stretch;" class="summary-bottom-row">
    <!-- Rating Block -->
    <div style="background:rgba(255,255,255,0.06); border-radius:8px; padding:14px 18px; display:flex; align-items:center; gap:16px;">
      <div>
        <div style="font-size:38px; font-weight:900; line-height:1; color:#ffffff;">0.0</div>
        <div style="font-size:10px; color:#c7b8ad; text-transform:uppercase; font-weight:700; margin-top:4px;">out of 5</div>
      </div>
      <div style="flex:1;">
        <div style="display:flex; flex-direction:column; gap:2px; font-size:10px; color:#c7b8ad;">
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★★★</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px;"></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★★☆</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px;"></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★☆☆</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px;"></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★★☆☆☆</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px;"></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★☆☆☆☆</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px;"></span></div>
        </div>
        <div style="font-size:11px; color:#c7b8ad; margin-top:4px; font-weight:600;">0 Reviews</div>
      </div>
    </div>

    <!-- Green Box (Highlights / Pros) -->
    <div style="background:rgba(34,197,94,0.06); border:1.5px solid #22c55e; border-radius:8px; padding:12px 16px;">
      <div style="font-size:12px; color:#f0fdf4; line-height:1.6; font-weight:600;">
        <div>High-Speed NVMe</div>
        <div>ProMotion 120Hz</div>
        <div>Long Battery Life</div>
        <div>Aluminum Unibody</div>
      </div>
    </div>

    <!-- Red Box (Caveats / Cons) -->
    <div style="background:rgba(239,68,68,0.06); border:1.5px solid #ef4444; border-radius:8px; padding:12px 16px;">
      <div style="font-size:12px; color:#fef2f2; line-height:1.6; font-weight:600;">
        <div>Non-upgradable RAM</div>
        <div>Premium pricing</div>
      </div>
    </div>
  </div>
</section>

<!-- Quick Navigation Pills (Matching Screenshot) -->
<div style="display:flex; gap:10px; margin:0 0 24px 0; flex-wrap:wrap; align-items:center;">
  <a href="#specifications" style="background:#2b1f1a; color:#ffffff; padding:8px 18px; border-radius:24px; font-size:13px; font-weight:700; text-decoration:none;">Technical Specs</a>
  <a href="#user-reviews-ratings" style="background:#ffffff; color:#2b1f1a; padding:8px 18px; border-radius:24px; font-size:13px; font-weight:700; text-decoration:none; border:1px solid #d1d5db;">Opinions 0</a>
  <a href="#specifications" style="background:#ffffff; color:#2b1f1a; padding:8px 18px; border-radius:24px; font-size:13px; font-weight:700; text-decoration:none; border:1px solid #d1d5db;">Photos</a>
  <a href="/compare?model={{listing_name}}" style="background:#2563eb; color:#ffffff; padding:8px 18px; border-radius:24px; font-size:13px; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:6px;">⚡ Compare Model</a>
</div>
`;

function replaceHeroSection(filePath, newTopSection) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace <section class="device-summary-hero-card"...> or <section class="hero"...>
  let startIdx = content.indexOf('<section class="device-summary-hero-card"');
  if (startIdx === -1) {
    startIdx = content.indexOf('<section class="hero"');
  }

  if (startIdx !== -1) {
    // Find the end of the quick navigation pills or hero
    let endIdx = content.indexOf('<!-- Quick Section Tabs', startIdx);
    if (endIdx !== -1) {
      endIdx = content.indexOf('</div>', endIdx) + 6;
    } else {
      endIdx = content.indexOf('<!-- Quick Navigation Pills', startIdx);
      if (endIdx !== -1) {
        endIdx = content.indexOf('</div>', endIdx) + 6;
      } else {
        endIdx = content.indexOf('</section>', startIdx) + 10;
      }
    }
    content = content.slice(0, startIdx) + newTopSection + content.slice(endIdx);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Successfully updated:', filePath, 'Size:', content.length);
  } else {
    console.warn('Hero section not found in:', filePath);
  }
}

replaceHeroSection(mobilePath, mobileTopSection);
replaceHeroSection(laptopPath, laptopTopSection);
console.log('Updated Mobile and Laptop templates with exact 2-3 word format and cocoa theme!');
