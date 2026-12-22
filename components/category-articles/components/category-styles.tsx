import React from 'react'

export function CategoryScopedStyles() {
  return (
    <style dangerouslySetInnerHTML={{ __html: `
      /* Scoped Category Article Design System */
      .cat-article {
        --blue: #2563eb;
        --navy: #0f172a;
        --muted: #475569;
        --line: #dbe3ee;
        --soft: #eff6ff;
        --paper: #ffffff;
        font-feature-settings: "cv02", "cv03", "cv04", "cv11";
      }

      .dark .cat-article {
        --blue: #3b82f6;
        --navy: #f8fafc;
        --muted: #94a3b8;
        --line: #334155;
        --soft: rgba(37, 99, 235, 0.12);
        --paper: #1e293b;
      }

      .cat-article .hero-grid {
        display: grid;
        grid-template-columns: 340px minmax(0, 1fr);
        gap: 32px;
        padding: 28px;
        border: 1px solid var(--line);
        background: linear-gradient(115deg, var(--paper) 30%, var(--soft));
        border-radius: 18px;
        box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
      }

      .cat-article .hero-panoramic {
        display: block;
        padding: 0;
        overflow: hidden;
        border: 1px solid var(--line);
        border-radius: 18px;
        background: var(--paper);
      }

      .cat-article .panoramic-img {
        width: 100%;
        height: auto;
        min-height: 240px;
        aspect-ratio: 2.1;
        object-fit: cover;
        display: block;
      }

      .cat-article .contained-art {
        margin: 0;
        background: var(--paper);
        border: 1px solid var(--line);
        border-radius: 12px;
        overflow: hidden;
        display: grid;
        grid-template-rows: minmax(320px, 1fr);
        align-self: stretch;
      }

      .cat-article .contained-art img {
        display: block;
        width: 100%;
        height: 100%;
        min-height: 0;
        object-fit: contain;
        object-position: center;
        padding: 16px;
      }

      .cat-article .price-panel {
        background: var(--paper);
        border: 1px solid #bfdbfe;
        border-left: 4px solid var(--blue);
        border-radius: 10px;
        padding: 14px 20px;
        margin-bottom: 18px;
      }

      .cat-article .price-number {
        font-size: clamp(26px, 3.5vw, 36px);
        line-height: 1.2;
        font-weight: 800;
        letter-spacing: -0.03em;
        color: var(--blue);
        display: inline-block;
        margin: 4px 12px 4px 0;
      }

      .cat-article .facts-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
        gap: 10px;
        margin-top: 14px;
      }

      .cat-article .fact-card {
        border: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.7);
        border-radius: 10px;
        padding: 10px 14px;
        min-width: 0;
      }

      .dark .cat-article .fact-card {
        background: rgba(30, 41, 59, 0.7);
      }

      /* other categories keep the original look: value first, small label below */
      .cat-article .facts-grid:not(.device-facts) .fact-card {
        display: flex;
        flex-direction: column-reverse;
      }
      .cat-article .facts-grid:not(.device-facts) .fact-card b {
        display: block;
        font-size: 14px;
        line-height: 1.35;
        overflow-wrap: anywhere;
        color: var(--navy);
      }
      .cat-article .facts-grid:not(.device-facts) .fact-card span {
        font-size: 11px;
        color: var(--muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        font-weight: 600;
      }

      .cat-article .facts-grid.device-facts .fact-card {
        text-align: center;
        padding: 14px 10px 12px;
      }
      .cat-article .facts-grid.device-facts .fact-card .fact-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: #eff6ff;
        color: #2563eb;
        margin-bottom: 8px;
      }
      .dark .cat-article .facts-grid.device-facts .fact-card .fact-icon {
        background: rgba(37, 99, 235, 0.18);
        color: #93c5fd;
      }
      .cat-article .facts-grid.device-facts .fact-card span {
        display: block;
        font-size: 11.5px;
        color: #2563eb;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        font-weight: 700;
        margin-bottom: 3px;
      }
      .dark .cat-article .facts-grid.device-facts .fact-card span {
        color: #93c5fd;
      }
      .cat-article .facts-grid.device-facts .fact-card b {
        display: block;
        font-size: 15px;
        line-height: 1.3;
        overflow-wrap: anywhere;
        color: var(--navy);
        font-weight: 800;
      }

      .cat-article .contained-art.wide {
        align-self: start;
        grid-template-rows: auto;
        aspect-ratio: 1 / 1;
      }
      .cat-article .contained-art.wide img {
        object-fit: cover;
        object-position: 69% 50%;
        padding: 0;
      }

      .cat-article .jump-bar {
        position: sticky;
        top: 64px;
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(12px);
        z-index: 20;
        border-top: 1px solid var(--line);
        border-bottom: 1px solid var(--line);
        margin: 28px 0;
      }

      .dark .cat-article .jump-bar {
        background: rgba(15, 23, 42, 0.94);
      }

      .cat-article .jump-bar-inner {
        display: flex;
        gap: 24px;
        overflow-x: auto;
        white-space: nowrap;
        padding: 0 4px;
        scrollbar-width: thin;
      }

      .cat-article .jump-link {
        padding: 14px 0;
        font-size: 12px;
        font-weight: 700;
        color: var(--muted);
        text-decoration: none;
        border-bottom: 2px solid transparent;
        transition: color 0.15s, border-color 0.15s;
      }

      .cat-article .jump-link:hover {
        color: var(--blue);
        border-bottom-color: var(--blue);
      }

      .cat-article .article-section {
        background: var(--paper);
        border: 1px solid var(--line);
        border-radius: 14px;
        padding: 24px sm:30px;
        margin: 24px 0;
      }

      .cat-article .table-scroll {
        overflow-x: auto;
        border: 1px solid var(--line);
        border-radius: 10px;
        margin-top: 14px;
      }

      .cat-article .spec-table,
      .cat-article .prices-table {
        border-collapse: collapse;
        width: 100%;
        text-align: left;
        font-size: 13.5px;
      }

      .cat-article .spec-table th,
      .cat-article .spec-table td,
      .cat-article .prices-table th,
      .cat-article .prices-table td {
        padding: 12px 18px;
        vertical-align: top;
        line-height: 1.6;
        border-top: 1px solid var(--line);
      }

      .cat-article .spec-table tr:first-child th,
      .cat-article .spec-table tr:first-child td,
      .cat-article .prices-table tr:first-child th,
      .cat-article .prices-table tr:first-child td {
        border-top: 0;
      }

      .cat-article .spec-table th {
        width: 28%;
        color: var(--muted);
        font-weight: 600;
        background: rgba(239, 246, 255, 0.4);
      }

      .dark .cat-article .spec-table th {
        background: rgba(30, 41, 59, 0.5);
      }

      .cat-article .prices-table th {
        background: var(--soft);
        font-size: 11px;
        color: #1e40af;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        font-weight: 700;
      }

      .dark .cat-article .prices-table th {
        color: #93c5fd;
      }

      .cat-article .prices-table tr:nth-child(even) {
        background: rgba(248, 250, 252, 0.6);
      }

      .dark .cat-article .prices-table tr:nth-child(even) {
        background: rgba(30, 41, 59, 0.3);
      }

      /* Centered H3 Pros and Cons with Two Equal Boxes */
      .cat-article .proscons-wrap {
        margin: 28px 0;
      }

      .cat-article .proscons-heading {
        text-align: center;
        margin-bottom: 20px;
      }

      .cat-article .proscons-heading h3 {
        font-size: 20px;
        font-weight: 800;
        letter-spacing: -0.02em;
        margin: 0;
        color: var(--navy);
      }

      .cat-article .proscons-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
      }

      .cat-article .pro-box {
        border: 1px solid #bbf7d0;
        background: #f0fdf4;
        border-radius: 12px;
        padding: 22px;
      }

      .dark .cat-article .pro-box {
        border-color: #166534;
        background: rgba(20, 83, 45, 0.2);
      }

      .cat-article .pro-box h4 {
        color: #166534;
        font-size: 15px;
        font-weight: 800;
        margin: 0 0 12px 0;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .dark .cat-article .pro-box h4 {
        color: #4ade80;
      }

      .cat-article .con-box {
        border: 1px solid #fed7aa;
        background: #fff7ed;
        border-radius: 12px;
        padding: 22px;
      }

      .dark .cat-article .con-box {
        border-color: #9a3412;
        background: rgba(124, 45, 18, 0.2);
      }

      .cat-article .con-box h4 {
        color: #9a3412;
        font-size: 15px;
        font-weight: 800;
        margin: 0 0 12px 0;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .dark .cat-article .con-box h4 {
        color: #fb923c;
      }

      .cat-article .proscons-list {
        margin: 0;
        padding-left: 20px;
        font-size: 13.5px;
        line-height: 1.6;
        color: var(--muted);
      }

      .cat-article .proscons-list li + li {
        margin-top: 8px;
      }

      /* Native FAQ Details */
      .cat-article .faq-item {
        border-bottom: 1px solid var(--line);
        padding: 16px 0;
      }

      .cat-article .faq-item:last-child {
        border-bottom: 0;
      }

      .cat-article .faq-summary {
        cursor: pointer;
        font-size: 15px;
        font-weight: 700;
        color: var(--navy);
        outline: none;
        user-select: none;
      }

      .cat-article .faq-summary:hover {
        color: var(--blue);
      }

      .cat-article .faq-body {
        margin-top: 10px;
        color: var(--muted);
        font-size: 14px;
        line-height: 1.65;
      }

      @media (max-width: 850px) {
        .cat-article .hero-grid {
          grid-template-columns: 240px minmax(0, 1fr);
          gap: 20px;
          padding: 20px;
        }
        .cat-article .proscons-grid {
          grid-template-columns: 1fr;
          gap: 16px;
        }
      }

      @media (max-width: 640px) {
        .cat-article .hero-grid {
          grid-template-columns: 1fr;
          padding: 16px;
        }
        .cat-article .panoramic-img {
          aspect-ratio: 1.35;
        }
        .cat-article .contained-art {
          grid-template-rows: 280px;
        }
        .cat-article .jump-bar {
          top: 56px;
        }
      }
    ` }} />
  )
}
