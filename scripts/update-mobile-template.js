const fs = require('fs');
const path = require('path');

const templateContent = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="A smooth AMOLED display, a practical dual-camera system and room for everything you keep close."><title>{{listing_name}} | Mobile Phones</title><style>/* Local, dependency-free editorial design system. */
:root{--ink:#18202c;--muted:#697281;--accent:#6153c7;--paper:#fff;--canvas:#f7f7fa;--line:#e3e5eb;--soft:#eeecfa;--display:"Segoe UI",Arial,sans-serif}*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:94px}body{margin:0;background:var(--canvas);color:var(--ink);font:15px/1.65 "Segoe UI",Arial,sans-serif;-webkit-font-smoothing:antialiased}a{color:inherit;text-decoration:none}button,input,select,textarea{font:inherit}button,a,input,select,summary{touch-action:manipulation}button{cursor:pointer}img{max-width:100%;display:block}h1,h2,h3,p,dd,dt{overflow-wrap:anywhere}h1,h2,h3,p{margin-top:0}h1{font-family:var(--display);font-size:clamp(40px,4.8vw,70px);line-height:1.04;letter-spacing:-.055em;font-weight:750;margin-bottom:22px}h2{font:700 30px/1.2 var(--display);letter-spacing:-.035em;margin-bottom:18px}h3{font:650 18px/1.3 var(--display);letter-spacing:-.01em}p{margin-bottom:18px}.wrap{width:min(1240px,calc(100% - 64px));margin:auto}.site-header{background:var(--paper);border-bottom:1px solid var(--line)}.header-row{min-height:74px;display:flex;align-items:center;justify-content:space-between;gap:24px}.wordmark{font-size:21px;font-weight:850;letter-spacing:-.05em;display:flex;align-items:center;gap:10px}.brand-symbol{display:grid;place-items:center;width:27px;height:27px;background:var(--accent);color:white;font-size:13px;border-radius:7px;letter-spacing:0}.header-links{display:flex;align-items:center;gap:25px;font-size:12px;font-weight:650}.header-links a:hover{color:var(--accent)}.backlink{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}.demo-note{background:var(--soft);color:var(--accent);font-size:10px;text-align:center;padding:7px 16px;letter-spacing:.03em}.breadcrumb{font-size:11px;color:var(--muted);margin:25px 0;display:flex;gap:10px;align-items:center}.breadcrumb span:last-child{color:var(--ink)}.kicker{display:block;text-transform:uppercase;color:var(--accent);font-size:10px;font-weight:800;letter-spacing:.17em;margin-bottom:18px}.lead{font-size:16px;line-height:1.7;color:var(--muted);max-width:560px}.micro{font-size:11px;color:var(--muted)}.hero{position:relative;margin-bottom:30px}.hero-grid{display:grid;grid-template-columns:1.04fr 1fr;gap:58px;align-items:center}.hero-copy{padding:20px 0}.visual{position:relative;min-width:0;overflow:hidden;border-radius:22px;background:var(--soft)}.visual img{width:100%;height:100%;object-fit:cover;aspect-ratio:1.13}.visual figcaption,.visual-caption{position:absolute;bottom:14px;left:16px;font-size:9px;letter-spacing:.05em;text-transform:uppercase;background:#ffffffd9;color:#3d4754;border-radius:3px;padding:4px 7px}.visual{margin:0}.price{border-top:1px solid var(--line);padding-top:20px;margin-top:22px}.price-label{font-size:10px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--muted)}.price-value{font-size:30px;font-weight:750;letter-spacing:-.035em;line-height:1.25;margin:5px 0}.price small{font-size:11px;color:var(--muted)}.hero-actions{display:flex;gap:12px;align-items:center;margin-top:24px;flex-wrap:wrap}.btn{border:1px solid var(--accent);background:var(--accent);color:white;font-size:12px;font-weight:700;padding:12px 20px;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;gap:20px;min-height:44px}.btn.secondary{color:var(--ink);border-color:var(--line);background:var(--paper)}.btn:hover{filter:brightness(.94)}.tags{display:flex;gap:7px;flex-wrap:wrap;margin:15px 0}.tag{display:inline-block;background:var(--soft);color:var(--accent);font-size:10px;font-weight:650;padding:5px 9px;border-radius:4px}.jumpbar{position:sticky;top:0;z-index:5;background:var(--paper);border-top:1px solid var(--line);border-bottom:1px solid var(--line);margin-bottom:42px}.jumpbar .wrap{display:flex;gap:30px;align-items:center;min-height:54px;overflow-x:auto;white-space:nowrap}.jumpbar a{padding:15px 0;font-size:12px;font-weight:700;color:var(--muted);border-bottom:2px solid transparent}.jumpbar a:hover,.jumpbar a:focus{color:var(--accent);border-color:var(--accent)}.content-layout{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:36px}.content-main{min-width:0}.section-head{display:flex;justify-content:space-between;align-items:baseline;gap:20px;margin-bottom:24px}.section-head h2{margin:0}.section-head span{font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:.1em}.overview{margin-bottom:44px}.overview p{max-width:76ch}.overview .intro{font-size:19px;color:var(--ink);line-height:1.7}.sidebar{align-self:start;position:sticky;top:84px}.specs{margin-bottom:52px}.spec-card{margin-bottom:16px;border:1px solid var(--line);border-radius:10px;background:var(--paper);overflow:hidden}.spec-title{display:flex;align-items:center;gap:12px;background:var(--soft);padding:16px 22px;border-bottom:1px solid var(--line);margin:0;font:700 14px/1.5 "Segoe UI",Arial,sans-serif;letter-spacing:0}.spec-number{font-size:10px;color:var(--accent);font-weight:750}.spec-card dl{margin:0;padding:4px 22px}.spec-row{display:grid;grid-template-columns:minmax(0,38fr) minmax(0,62fr);gap:24px;padding:12px 0;border-bottom:1px solid var(--line);align-items:start}.spec-row:last-child{border:0}dt{font-size:12px;color:var(--muted);line-height:1.6;min-width:0}dd{font-size:13px;margin:0;font-weight:550;line-height:1.6;min-width:0}.story-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 30px;margin:20px 0 48px}.story{border-top:2px solid var(--ink);padding-top:20px;min-width:0}.story:first-child{grid-column:1/-1}.story-index{display:block;font-size:10px;color:var(--accent);letter-spacing:.1em;margin-bottom:10px}.story h3{font-size:20px}.story p{font-size:13px;color:var(--muted);margin-bottom:0}.faq{border-top:1px solid var(--line);padding-top:32px;margin-bottom:40px}details{border-bottom:1px solid var(--line);padding:19px 0}summary{font-size:14px;font-weight:650;cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:20px}summary::-webkit-details-marker{display:none}summary:after{content:"+";font-size:18px;color:var(--accent);flex:none}details[open] summary:after{content:"−"}details p{font-size:13px;color:var(--muted);margin:15px 25px 0 0}.notice{font-size:11px;color:var(--muted);border-left:2px solid var(--accent);padding:2px 0 2px 16px;margin:20px 0 40px}.notice p{margin:0}.site-footer{margin-top:46px;border-top:1px solid var(--line);padding:30px 0;font-size:11px;color:var(--muted)}.footer-row{display:flex;gap:20px;justify-content:space-between;align-items:center}.copy-dialog{border:1px solid var(--line);border-radius:15px;width:min(900px,90vw);padding:25px;background:var(--paper);color:var(--ink)}.copy-dialog::backdrop{background:#11182799}.copy-dialog textarea{display:block;width:100%;height:55vh;resize:vertical;font:11px/1.5 Consolas,monospace;margin:15px 0;border:1px solid var(--line);padding:15px}.dialog-actions{display:flex;justify-content:space-between;gap:12px}.copy-status{font-size:12px;color:var(--muted)}
.mobile{--accent:#6250bd;--soft:#f0edfb;--canvas:#faf9fd}.mobile .hero-copy .tag{border-radius:30px}.mobile .visual{border-radius:26px}.mobile .visual img{object-fit:cover}.mobile .hero h1{font-size:62px}.mobile .spec-card{border:0;border-bottom:1px solid var(--line);border-radius:0}.mobile .spec-title{border-radius:8px;border:0}.mobile .spec-card dl{padding-bottom:12px}

body.project-match{--ink:#0f172a;--muted:#475569;--accent:#2563eb;--paper:#fff;--canvas:#f8fafc;--line:#dbe3ee;--soft:#eff6ff;font-family:Inter,"Segoe UI",Arial,sans-serif}
.project-match .site-header{background:#fff;color:#0f172a;border-bottom:1px solid #dbe3ee}
.project-match .header-row{min-height:80px;border:0}
.project-match .wordmark{font:800 25px/1.1 Inter,"Segoe UI",sans-serif;letter-spacing:-.05em;text-transform:none;font-style:normal}
.project-match .brand-symbol{display:grid;background:#2563eb;color:#fff;border-radius:10px;width:39px;height:39px;font-size:23px}
.brand-copy small{display:block;font-size:10px;letter-spacing:.06em;font-weight:500;color:#475569;margin-top:5px}
.project-match .demo-note{font-size:11px;background:#eff6ff;color:#1e40af}
.project-match .btn{background:#2563eb;border-color:#2563eb;color:#fff}
.project-match .btn.secondary{background:white;color:#0f172a;border-color:#94a3b8}
.project-match .kicker,.project-match .tag{color:#1d4ed8}
.project-match .tag{background:#eff6ff}
.project-match .spec-row{grid-template-columns:minmax(0,36fr) minmax(0,64fr);gap:24px;padding:15px 0}
.project-match dt{font-size:13px;color:#475569}.project-match dd{font-size:14px;color:#0f172a;line-height:1.7}
.project-match .spec-title{background:#eff6ff;color:#0f172a;border-color:#dbe3ee}
.project-match .spec-number{color:#1d4ed8}

@media(max-width:1080px){.content-layout{grid-template-columns:minmax(0,1fr) 260px;gap:24px}}
@media(max-width:900px){.content-layout{grid-template-columns:1fr;gap:24px}.summary-body-grid{grid-template-columns:1fr !important}.device-gallery-col{justify-content:center;margin-bottom:14px}.tiles-grid{grid-template-columns:repeat(2,minmax(0,1fr)) !important}.summary-bottom-row{grid-template-columns:1fr !important}}
@media(max-width:580px){.wrap{width:calc(100% - 32px)}.header-row{min-height:65px;gap:12px}.wordmark{font-size:18px}.tiles-grid{grid-template-columns:1fr !important}}
</style></head><body class="mobile project-match"><header class="site-header"><div class="wrap header-row"><a class="wordmark" href="index.html"><span class="brand-symbol" aria-hidden="true">✦</span><span class="brand-copy">PriceIQ<small>GLOBAL PRICE INTELLIGENCE</small></span></a><nav class="header-links" aria-label="Main"><a class="category-home" href="index.html">The collection</a><a class="optional" href="#specifications">Details</a><button id="show-code" class="btn secondary" type="button">View / copy code</button></nav></div></header><div class="demo-note">REUSABLE TEMPLATE · Replace placeholders and concept images before publishing</div><main id="top"><div class="wrap"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Collection</a><span aria-hidden="true">/</span><span>Mobile Phones</span></nav>

<!-- 📱 WHATMOBILE / GSMARENA EXACT KEY FEATURE SUMMARY BOX (MATCHING EXACT USER SCREENSHOT) -->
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

    <!-- Right 8 Key Feature Spec Cards (3-Column Layout Matching User Screenshot) -->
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
    <!-- Rating Block (Linked to Interactive Reviews Section) -->
    <a href="#user-reviews-ratings" style="text-decoration:none; color:inherit; background:rgba(255,255,255,0.06); border-radius:8px; padding:14px 18px; display:flex; align-items:center; gap:16px; cursor:pointer;" title="Click to view and submit reviews">
      <div>
        <div id="hero-rating-score" style="font-size:38px; font-weight:900; line-height:1; color:#ffffff;">0.0</div>
        <div style="font-size:10px; color:#c7b8ad; text-transform:uppercase; font-weight:700; margin-top:4px;">out of 5</div>
      </div>
      <div style="flex:1;">
        <div style="display:flex; flex-direction:column; gap:2px; font-size:10px; color:#c7b8ad;">
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★★★</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px; overflow:hidden;"><span id="hero-bar-5" style="display:block; height:100%; width:0%; background:#eab308; transition:width 0.4s ease;"></span></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★★☆</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px; overflow:hidden;"><span id="hero-bar-4" style="display:block; height:100%; width:0%; background:#eab308; transition:width 0.4s ease;"></span></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★★★☆☆</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px; overflow:hidden;"><span id="hero-bar-3" style="display:block; height:100%; width:0%; background:#eab308; transition:width 0.4s ease;"></span></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★★☆☆☆</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px; overflow:hidden;"><span id="hero-bar-2" style="display:block; height:100%; width:0%; background:#eab308; transition:width 0.4s ease;"></span></span></div>
          <div style="display:flex; align-items:center; gap:4px;"><span>★☆☆☆☆</span><span style="flex:1; height:3px; background:rgba(255,255,255,0.15); border-radius:2px; overflow:hidden;"><span id="hero-bar-1" style="display:block; height:100%; width:0%; background:#eab308; transition:width 0.4s ease;"></span></span></div>
        </div>
        <div id="hero-reviews-count" style="font-size:11px; color:#c7b8ad; margin-top:4px; font-weight:600;">0 Reviews</div>
      </div>
    </a>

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
  <a id="pill-opinions-count" href="#user-reviews-ratings" style="background:#ffffff; color:#2b1f1a; padding:8px 18px; border-radius:24px; font-size:13px; font-weight:700; text-decoration:none; border:1px solid #d1d5db;">Opinions 0</a>
  <a href="#specifications" style="background:#ffffff; color:#2b1f1a; padding:8px 18px; border-radius:24px; font-size:13px; font-weight:700; text-decoration:none; border:1px solid #d1d5db;">Photos</a>
  <a href="/compare?model={{listing_name}}" style="background:#2563eb; color:#ffffff; padding:8px 18px; border-radius:24px; font-size:13px; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:6px;">⚡ Compare Model</a>
</div>

</div>
<nav class="jumpbar" aria-label="Page sections"><div class="wrap"><a href="#overview">Overview</a><a href="#specifications">Full specifications</a><a href="#field-notes">The everyday details</a><a href="#user-reviews-ratings">Opinions &amp; Ratings</a><a href="#faq">FAQs</a></div></nav>
<div class="wrap content-layout"><div class="content-main"><section class="overview" id="overview"><span class="kicker">A brighter everyday.</span><h2>{{overview_title}}</h2><p class="intro">{{overview_content}}</p></section>
<section class="specs" id="specifications"><div class="section-head"><h2>Full specifications</h2><span>Details / 01</span></div><section class="spec-card"><h3 class="spec-title"><span class="spec-number">01</span>Performance &amp; Software</h3><dl><div class="spec-row"><dt>Chipset</dt><dd>{{chipset}}</dd></div><div class="spec-row"><dt>CPU</dt><dd>{{cpu}}</dd></div><div class="spec-row"><dt>GPU</dt><dd>{{gpu}}</dd></div><div class="spec-row"><dt>Operating system</dt><dd>{{operating_system}}</dd></div><div class="spec-row"><dt>Software update policy</dt><dd>{{software_update_policy}}</dd></div></dl></section><section class="spec-card"><h3 class="spec-title"><span class="spec-number">02</span>Memory &amp; Display</h3><dl><div class="spec-row"><dt>RAM</dt><dd>{{ram}}</dd></div><div class="spec-row"><dt>Storage</dt><dd>{{storage}}</dd></div><div class="spec-row"><dt>Memory card support</dt><dd>{{memory_card_support}}</dd></div><div class="spec-row"><dt>Display size</dt><dd>{{display_size}}</dd></div><div class="spec-row"><dt>Panel type</dt><dd>{{panel_type}}</dd></div><div class="spec-row"><dt>Resolution</dt><dd>{{resolution}}</dd></div><div class="spec-row"><dt>Refresh rate</dt><dd>{{refresh_rate}}</dd></div><div class="spec-row"><dt>Screen protection</dt><dd>{{screen_protection}}</dd></div></dl></section><section class="spec-card"><h3 class="spec-title"><span class="spec-number">03</span>Cameras</h3><dl><div class="spec-row"><dt>Rear camera setup</dt><dd>{{rear_camera_setup}}</dd></div><div class="spec-row"><dt>Front camera</dt><dd>{{front_camera}}</dd></div><div class="spec-row"><dt>Video recording</dt><dd>{{video_recording}}</dd></div><div class="spec-row"><dt>Optical stabilization</dt><dd>{{optical_stabilization}}</dd></div></dl></section><section class="spec-card"><h3 class="spec-title"><span class="spec-number">04</span>Battery &amp; Connectivity</h3><dl><div class="spec-row"><dt>Battery capacity mAh</dt><dd>{{battery_capacity_mah}}</dd></div><div class="spec-row"><dt>Wired charging W</dt><dd>{{wired_charging_w}}</dd></div><div class="spec-row"><dt>Wireless charging</dt><dd>{{wireless_charging}}</dd></div><div class="spec-row"><dt>SIM and eSIM</dt><dd>{{sim_and_esim}}</dd></div><div class="spec-row"><dt>Network bands</dt><dd>{{network_bands}}</dd></div><div class="spec-row"><dt>WiFi and Bluetooth</dt><dd>{{wifi_and_bluetooth}}</dd></div><div class="spec-row"><dt>USB port</dt><dd>{{usb_port}}</dd></div><div class="spec-row"><dt>NFC</dt><dd>{{nfc}}</dd></div></dl></section><section class="spec-card"><h3 class="spec-title"><span class="spec-number">05</span>Build &amp; Pakistan Market</h3><dl><div class="spec-row"><dt>Dimensions</dt><dd>{{dimensions}}</dd></div><div class="spec-row"><dt>Weight g</dt><dd>{{weight_g}}</dd></div><div class="spec-row"><dt>IP rating</dt><dd>{{ip_rating}}</dd></div><div class="spec-row"><dt>Colors</dt><dd>{{colors}}</dd></div><div class="spec-row"><dt>PTA status</dt><dd>{{pta_status}}</dd></div><div class="spec-row"><dt>Warranty provider</dt><dd>{{warranty_provider}}</dd></div></dl></section></section>
<section id="field-notes"><div class="section-head"><h2>The everyday details</h2><span>The finer points</span></div><div class="story-grid"><article class="story"><span class="story-index">FIELD NOTES / 01</span><h3>Everyday performance and software support</h3><p>{{article_1}}</p></article><article class="story"><span class="story-index">FIELD NOTES / 02</span><h3>Camera features and sample evidence</h3><p>{{article_2}}</p></article><article class="story"><span class="story-index">FIELD NOTES / 03</span><h3>Display and outdoor usability</h3><p>{{article_3}}</p></article><article class="story"><span class="story-index">FIELD NOTES / 04</span><h3>Battery life and charging</h3><p>{{article_4}}</p></article><article class="story"><span class="story-index">FIELD NOTES / 05</span><h3>Who should buy this phone</h3><p>{{article_5}}</p></article></div></section>

<!-- 🌟 USER OPINIONS & LIVE RATINGS SECTION (INTERACTIVE & DYNAMIC) -->
<section id="user-reviews-ratings" style="margin:42px 0; padding:28px 24px; background:#ffffff; border:1px solid #dbe3ee; border-radius:14px; box-shadow:0 4px 16px rgba(0,0,0,0.03);">
  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px; border-bottom:1px solid #e2e8f0; padding-bottom:18px; margin-bottom:24px;">
    <div>
      <h2 style="font-size:24px; font-weight:800; color:#0f172a; margin:0 0 4px 0;">User Opinions &amp; Ratings</h2>
      <p style="font-size:13px; color:#64748b; margin:0;">Real feedback and ratings from verified buyers and community members for {{listing_name}}.</p>
    </div>
    <a href="#submit-review-form" style="background:#2563eb; color:#ffffff; font-size:12px; font-weight:700; padding:10px 18px; border-radius:8px; text-decoration:none; display:inline-flex; align-items:center; gap:6px;">✍ Write an Opinion</a>
  </div>

  <!-- Overall Score Breakdown Card -->
  <div style="display:grid; grid-template-columns:auto 1fr; gap:24px; align-items:center; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:20px 24px; margin-bottom:28px;">
    <div style="text-align:center; padding-right:24px; border-right:1px solid #e2e8f0;">
      <div id="section-rating-score" style="font-size:48px; font-weight:900; color:#0f172a; line-height:1;">0.0</div>
      <div style="color:#eab308; font-size:17px; margin:5px 0;">★★★★★</div>
      <div id="section-reviews-count" style="font-size:12px; font-weight:700; color:#64748b;">Based on 0 opinions</div>
    </div>
    <div style="display:flex; flex-direction:column; gap:6px; font-size:11px; color:#475569;">
      <div style="display:flex; align-items:center; gap:8px;"><span>5★</span><div style="flex:1; height:6px; background:#e2e8f0; border-radius:3px; overflow:hidden;"><div id="bar-5" style="width:0%; height:100%; background:#eab308; transition:width 0.4s ease;"></div></div><span id="count-5">0</span></div>
      <div style="display:flex; align-items:center; gap:8px;"><span>4★</span><div style="flex:1; height:6px; background:#e2e8f0; border-radius:3px; overflow:hidden;"><div id="bar-4" style="width:0%; height:100%; background:#eab308; transition:width 0.4s ease;"></div></div><span id="count-4">0</span></div>
      <div style="display:flex; align-items:center; gap:8px;"><span>3★</span><div style="flex:1; height:6px; background:#e2e8f0; border-radius:3px; overflow:hidden;"><div id="bar-3" style="width:0%; height:100%; background:#eab308; transition:width 0.4s ease;"></div></div><span id="count-3">0</span></div>
      <div style="display:flex; align-items:center; gap:8px;"><span>2★</span><div style="flex:1; height:6px; background:#e2e8f0; border-radius:3px; overflow:hidden;"><div id="bar-2" style="width:0%; height:100%; background:#eab308; transition:width 0.4s ease;"></div></div><span id="count-2">0</span></div>
      <div style="display:flex; align-items:center; gap:8px;"><span>1★</span><div style="flex:1; height:6px; background:#e2e8f0; border-radius:3px; overflow:hidden;"><div id="bar-1" style="width:0%; height:100%; background:#eab308; transition:width 0.4s ease;"></div></div><span id="count-1">0</span></div>
    </div>
  </div>

  <!-- Review Submission Form -->
  <form id="submit-review-form" onsubmit="handleReviewSubmit(event)" style="background:#ffffff; border:1px solid #cbd5e1; border-radius:12px; padding:22px; margin-bottom:28px;">
    <h3 style="font-size:16px; font-weight:750; color:#0f172a; margin:0 0 14px 0;">Submit Your Review for {{listing_name}}</h3>
    <div style="margin-bottom:14px;">
      <label style="display:block; font-size:12px; font-weight:700; color:#334155; margin-bottom:6px;">Select Rating *</label>
      <div id="star-picker" style="display:flex; gap:6px; font-size:28px; cursor:pointer; color:#e2e8f0;">
        <span onclick="setRating(1)">★</span>
        <span onclick="setRating(2)">★</span>
        <span onclick="setRating(3)">★</span>
        <span onclick="setRating(4)">★</span>
        <span onclick="setRating(5)">★</span>
      </div>
      <input type="hidden" id="selected-stars" value="5" required />
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px;">
      <div>
        <label style="display:block; font-size:12px; font-weight:700; color:#334155; margin-bottom:6px;">Your Name *</label>
        <input type="text" id="review-user-name" required placeholder="e.g. Ali Raza" style="width:100%; border:1px solid #cbd5e1; border-radius:6px; padding:9px 12px; font-size:13px;" />
      </div>
      <div>
        <label style="display:block; font-size:12px; font-weight:700; color:#334155; margin-bottom:6px;">City / Area</label>
        <input type="text" id="review-user-city" placeholder="e.g. Lahore / Rawalpindi" style="width:100%; border:1px solid #cbd5e1; border-radius:6px; padding:9px 12px; font-size:13px;" />
      </div>
    </div>
    <div style="margin-bottom:16px;">
      <label style="display:block; font-size:12px; font-weight:700; color:#334155; margin-bottom:6px;">Your Opinion / Feedback *</label>
      <textarea id="review-user-comment" rows="3" required placeholder="Share your experience regarding camera quality, gaming battery backup, heat management, and PTA approval." style="width:100%; border:1px solid #cbd5e1; border-radius:6px; padding:10px 12px; font-size:13px; font-family:inherit;"></textarea>
    </div>
    <button type="submit" style="background:#2563eb; color:#ffffff; font-size:13px; font-weight:700; border:none; padding:10px 24px; border-radius:7px; cursor:pointer;">Publish Opinion &amp; Update Rating</button>
  </form>

  <!-- Live Reviews Feed -->
  <div id="user-reviews-list" style="display:flex; flex-direction:column; gap:14px;">
    <div id="no-reviews-placeholder" style="text-align:center; padding:22px; color:#64748b; font-size:13px; background:#f8fafc; border-radius:8px; border:1px dashed #cbd5e1;">
      No opinions published yet. Share your rating above to be the first!
    </div>
  </div>
</section>

<section class="faq" id="faq"><span class="kicker">Good to know</span><h2>Frequently asked questions</h2><details><summary>What is the price in Pakistan for this storage variant?</summary><p>{{faq_1_answer}}</p></details><details><summary>Is this unit PTA approved?</summary><p>{{faq_2_answer}}</p></details><details><summary>What warranty and accessories are included?</summary><p>{{faq_3_answer}}</p></details><details><summary>How long will software updates be supported?</summary><p>{{faq_4_answer}}</p></details></section>
<div class="notice"><p>{{information_notice}}</p></div></div>

<!-- 📱 RIGHT SIDEBAR: COMPETITIVE PHONES (MATCHING EXACT USER SCREENSHOT) -->
<aside class="sidebar" style="align-self:start; position:sticky; top:24px;">
  <div style="background:#ffffff; border:1px solid #dbe3ee; border-radius:12px; padding:22px; margin-bottom:24px; box-shadow:0 4px 16px rgba(0,0,0,0.03);">
    <h3 style="font-size:16px; font-weight:800; color:#0f172a; margin:0 0 16px 0; border-bottom:2px solid #dc2626; display:inline-block; padding-bottom:4px; letter-spacing:-0.01em;">
      Competitive Phones
    </h3>
    <div style="display:flex; flex-direction:column; gap:12px;">
      <!-- Comp 1 -->
      <a href="/compare?model={{listing_name}}&amp;with=Xiaomi+13+Lite" style="display:flex; gap:12px; align-items:center; padding:8px 0; border-bottom:1px solid #f1f5f9; text-decoration:none; color:inherit;">
        <div style="width:42px; height:54px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; overflow:hidden; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <img src="assets/phone.png" alt="Xiaomi 13 Lite" style="max-height:90%; max-width:90%; object-fit:contain; filter:hue-rotate(180deg);" />
        </div>
        <div style="flex:1; min-width:0;">
          <div style="font-size:13px; font-weight:700; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Xiaomi 13 Lite</div>
          <div style="font-size:11.5px; color:#2563eb; font-weight:700; margin-top:2px;">PKR 114,999</div>
        </div>
      </a>

      <!-- Comp 2 -->
      <a href="/compare?model={{listing_name}}&amp;with=Samsung+Galaxy+A55" style="display:flex; gap:12px; align-items:center; padding:8px 0; border-bottom:1px solid #f1f5f9; text-decoration:none; color:inherit;">
        <div style="width:42px; height:54px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; overflow:hidden; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <img src="assets/phone.png" alt="Samsung Galaxy A55" style="max-height:90%; max-width:90%; object-fit:contain; filter:hue-rotate(240deg);" />
        </div>
        <div style="flex:1; min-width:0;">
          <div style="font-size:13px; font-weight:700; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Samsung Galaxy A55 5G</div>
          <div style="font-size:11.5px; color:#2563eb; font-weight:700; margin-top:2px;">PKR 134,999</div>
        </div>
      </a>

      <!-- Comp 3 -->
      <a href="/compare?model={{listing_name}}&amp;with=Redmi+Note+13+Pro" style="display:flex; gap:12px; align-items:center; padding:8px 0; border-bottom:1px solid #f1f5f9; text-decoration:none; color:inherit;">
        <div style="width:42px; height:54px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; overflow:hidden; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <img src="assets/phone.png" alt="Redmi Note 13 Pro" style="max-height:90%; max-width:90%; object-fit:contain; filter:hue-rotate(90deg);" />
        </div>
        <div style="flex:1; min-width:0;">
          <div style="font-size:13px; font-weight:700; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Redmi Note 13 Pro+</div>
          <div style="font-size:11.5px; color:#2563eb; font-weight:700; margin-top:2px;">PKR 112,999</div>
        </div>
      </a>

      <!-- Comp 4 -->
      <a href="/compare?model={{listing_name}}&amp;with=Realme+12+Pro" style="display:flex; gap:12px; align-items:center; padding:8px 0; border-bottom:1px solid #f1f5f9; text-decoration:none; color:inherit;">
        <div style="width:42px; height:54px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; overflow:hidden; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <img src="assets/phone.png" alt="Realme 12 Pro" style="max-height:90%; max-width:90%; object-fit:contain; filter:hue-rotate(30deg);" />
        </div>
        <div style="flex:1; min-width:0;">
          <div style="font-size:13px; font-weight:700; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Realme 12 Pro+ 5G</div>
          <div style="font-size:11.5px; color:#2563eb; font-weight:700; margin-top:2px;">PKR 99,999</div>
        </div>
      </a>

      <!-- Comp 5 -->
      <a href="/compare?model={{listing_name}}&amp;with=Infinix+Zero+40" style="display:flex; gap:12px; align-items:center; padding:8px 0; text-decoration:none; color:inherit;">
        <div style="width:42px; height:54px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; overflow:hidden; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <img src="assets/phone.png" alt="Infinix Zero 40" style="max-height:90%; max-width:90%; object-fit:contain; filter:hue-rotate(300deg);" />
        </div>
        <div style="flex:1; min-width:0;">
          <div style="font-size:13px; font-weight:700; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Infinix Zero 40 5G</div>
          <div style="font-size:11.5px; color:#2563eb; font-weight:700; margin-top:2px;">PKR 69,999</div>
        </div>
      </a>
    </div>
    <a href="/category/mobile-phones" style="display:block; text-align:center; margin-top:14px; padding:8px 12px; background:#eff6ff; color:#2563eb; font-size:12px; font-weight:700; border-radius:6px; text-decoration:none;">
      Browse All Mobile Prices ↗
    </a>
  </div>

  <!-- Quick Market Note -->
  <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:18px;">
    <div style="font-size:11px; font-weight:800; text-transform:uppercase; color:#64748b; letter-spacing:0.06em; margin-bottom:6px;">Market Status</div>
    <div style="font-size:13px; font-weight:700; color:#0f172a;">Official Warranty Available</div>
    <div style="font-size:12px; color:#64748b; margin-top:4px; line-height:1.5;">All listed phone prices are verified with local authorized retail stores and distributors.</div>
  </div>
</aside>
</div></main><footer class="site-footer"><div class="wrap footer-row"><span>PriceIQ · Colour concept demo · Fictional sample content</span><a href="recommendations.md">Design recommendations ↗</a></div></footer><dialog class="copy-dialog" id="code-dialog" aria-labelledby="code-title"><h2 id="code-title">Page HTML code</h2><p class="micro">Copy this HTML with its embedded CSS. Keep the assets folder beside the file or update the image paths.</p><textarea id="code-text" aria-label="HTML source" readonly spellcheck="false"></textarea><div class="dialog-actions"><button class="btn" type="button" id="copy-code">Copy HTML</button><button class="btn secondary" type="button" id="close-code">Close</button></div><p class="copy-status" id="copy-status" aria-live="polite"></p></dialog><script>
const docSource='<!doctype html>\\n'+document.documentElement.outerHTML;
const codeDialog=document.getElementById('code-dialog');
document.getElementById('show-code')?.addEventListener('click',()=>{document.getElementById('code-text').value=docSource;codeDialog.showModal();});
document.getElementById('close-code')?.addEventListener('click',()=>codeDialog.close());
document.getElementById('copy-code')?.addEventListener('click',async()=>{const t=document.getElementById('code-text');t.focus();t.select();try{await navigator.clipboard.writeText(t.value);document.getElementById('copy-status').textContent='Code copied.';}catch{document.getElementById('copy-status').textContent='Code selected. Press Ctrl+C to copy.';}});

// Interactive User Review and Rating Management System
const modelKey = 'reviews_' + (document.title.split('|')[0] || 'device').trim();
let allReviews = [];

function loadReviews() {
  try {
    const raw = localStorage.getItem(modelKey);
    if (raw) allReviews = JSON.parse(raw);
  } catch(e) {}
  renderReviews();
}

function setRating(val) {
  document.getElementById('selected-stars').value = val;
  const stars = document.getElementById('star-picker').children;
  for (let i = 0; i < stars.length; i++) {
    stars[i].style.color = i < val ? '#eab308' : '#e2e8f0';
  }
}

function handleReviewSubmit(e) {
  e.preventDefault();
  const stars = parseInt(document.getElementById('selected-stars').value) || 5;
  const name = document.getElementById('review-user-name').value.trim();
  const city = document.getElementById('review-user-city').value.trim();
  const comment = document.getElementById('review-user-comment').value.trim();

  if (!name || !comment) return;

  const newRev = {
    id: Date.now(),
    name: name,
    city: city || 'Verified Visitor',
    stars: stars,
    comment: comment,
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  };

  allReviews.unshift(newRev);
  try { localStorage.setItem(modelKey, JSON.stringify(allReviews)); } catch(err) {}

  renderReviews();
  document.getElementById('submit-review-form').reset();
  setRating(5);
  alert('Thank you! Your opinion and rating have been published.');
}

function renderReviews() {
  const count = allReviews.length;
  const listEl = document.getElementById('user-reviews-list');

  if (count === 0) {
    if (listEl) listEl.innerHTML = '<div id="no-reviews-placeholder" style="text-align:center; padding:22px; color:#64748b; font-size:13px; background:#f8fafc; border-radius:8px; border:1px dashed #cbd5e1;">No opinions published yet. Share your rating above to be the first!</div>';
    updateScoreUI(0, 0, [0,0,0,0,0]);
    return;
  }

  let totalStars = 0;
  const counts = [0, 0, 0, 0, 0];
  let html = '';

  allReviews.forEach(r => {
    totalStars += r.stars;
    counts[r.stars - 1]++;
    const starStr = '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars);
    html += \`<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:16px 20px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <div style="font-weight:750; font-size:14px; color:#0f172a;">\${r.name} <span style="font-size:12px; font-weight:400; color:#64748b;">(\${r.city})</span></div>
        <div style="color:#eab308; font-size:14px; letter-spacing:1px;">\${starStr}</div>
      </div>
      <p style="font-size:13px; color:#334155; margin:0 0 6px 0; line-height:1.5;">\${r.comment}</p>
      <div style="font-size:11px; color:#94a3b8;">\${r.date} · Verified User Opinion</div>
    </div>\`;
  });

  if (listEl) listEl.innerHTML = html;
  const avg = (totalStars / count).toFixed(1);
  updateScoreUI(avg, count, counts);
}

function updateScoreUI(avg, total, counts) {
  // 1. Hero Card Updates
  const heroScore = document.getElementById('hero-rating-score');
  const heroCount = document.getElementById('hero-reviews-count');
  const pillCount = document.getElementById('pill-opinions-count');
  if (heroScore) heroScore.textContent = avg > 0 ? avg : '0.0';
  if (heroCount) heroCount.textContent = total + (total === 1 ? ' Review' : ' Reviews');
  if (pillCount) pillCount.textContent = 'Opinions ' + total;

  for (let i = 1; i <= 5; i++) {
    const pct = total > 0 ? Math.round((counts[i-1] / total) * 100) : 0;
    const heroBar = document.getElementById('hero-bar-' + i);
    const secBar = document.getElementById('bar-' + i);
    const countEl = document.getElementById('count-' + i);
    if (heroBar) heroBar.style.width = pct + '%';
    if (secBar) secBar.style.width = pct + '%';
    if (countEl) countEl.textContent = counts[i-1];
  }

  // 2. Section Breakdown Updates
  const secScore = document.getElementById('section-rating-score');
  const secCount = document.getElementById('section-reviews-count');
  if (secScore) secScore.textContent = avg > 0 ? avg : '0.0';
  if (secCount) secCount.textContent = 'Based on ' + total + (total === 1 ? ' opinion' : ' opinions');
}

// Initialize on page load
setRating(5);
loadReviews();
</script></body></html>`;

fs.writeFileSync(path.join(__dirname, '..', 'templates', '01-mobile-phones.html'), templateContent, 'utf8');
console.log('Successfully written templates/01-mobile-phones.html');
