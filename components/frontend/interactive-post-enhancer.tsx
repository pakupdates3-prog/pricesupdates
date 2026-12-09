'use client'

import { useEffect } from 'react'

export function InteractivePostEnhancer() {
  useEffect(() => {
    // 1. Interactive Engineering & Capacity Calculators (Solar, Battery, Water Pumps)
    function readNumber(id: string): number {
      const el = document.getElementById(id) as HTMLInputElement | null
      if (!el || el.value.trim() === '') return NaN
      const n = Number(el.value)
      return Number.isFinite(n) ? n : NaN
    }

    function updateTools() {
      const out = document.getElementById('calc-result')
      if (!out) return
      const kind = out.dataset.kind

      if (kind === 'battery') {
        const v = readNumber('voltage')
        const a = readNumber('capacity')
        const d = readNumber('depth')
        const ef = readNumber('efficiency')
        const w = readNumber('load')
        out.textContent =
          v > 0 && a > 0 && d > 0 && d <= 100 && ef > 0 && ef <= 100 && w > 0
            ? 'Estimated runtime: ' + ((v * a * d) / 100 * (ef / 100) / w).toFixed(1) + ' hours'
            : 'Enter positive values; percentages must be 1–100.'
      }

      if (kind === 'solar') {
        const energy = readNumber('energy')
        const sun = readNumber('sun')
        const loss = readNumber('loss')
        out.textContent =
          energy > 0 && sun > 0 && loss >= 0 && loss < 100
            ? 'Indicative array: ' + (energy / (sun * (1 - loss / 100))).toFixed(2) + ' kWp'
            : 'Enter positive energy and sun hours; losses must be 0–99%.'
      }

      if (kind === 'pump') {
        const height = readNumber('height')
        const loss = readNumber('loss')
        out.textContent =
          height >= 0 && loss >= 0
            ? 'Total dynamic head: ' + (height + loss).toFixed(1) + ' m'
            : 'Enter non-negative head and loss values.'
      }
    }

    // Bind listeners to all calculator inputs
    const toolInputs = document.querySelectorAll('.tool input')
    toolInputs.forEach((el) => {
      el.addEventListener('input', updateTools)
    })
    updateTools()

    // 2. Interactive Opinions & Reviews in Post Templates
    const opinionForm = document.getElementById('opinion-form') as HTMLFormElement | null
    if (opinionForm) {
      opinionForm.addEventListener('submit', (e) => {
        e.preventDefault()
        const nameInput = document.getElementById('opinion-name') as HTMLInputElement | null
        const ratingSelect = document.getElementById('opinion-rating') as HTMLSelectElement | null
        const textInput = document.getElementById('opinion-text') as HTMLTextAreaElement | null
        const list = document.getElementById('opinions-list')
        const successMsg = document.getElementById('opinion-success')

        if (!nameInput?.value.trim() || !textInput?.value.trim()) {
          alert('Please enter your name and thoughts.')
          return
        }

        const ratingNum = parseInt(ratingSelect?.value || '5', 10)
        const starStr = '★'.repeat(ratingNum) + '☆'.repeat(5 - ratingNum)

        if (list) {
          const item = document.createElement('div')
          item.className = 'opinion-card'
          item.innerHTML = `
            <div class="opinion-head">
              <span class="opinion-author">${nameInput.value.trim()}</span>
              <span class="stars">${starStr}</span>
            </div>
            <p class="opinion-body">${textInput.value.trim()}</p>
            <span class="micro opinion-date">Just now (Verified visitor)</span>
          `
          list.prepend(item)
        }

        // Also update any score badge in the header or hero if present
        const ratingScoreEl = document.querySelector('.rating-score strong')
        if (ratingScoreEl) {
          ratingScoreEl.textContent = ratingNum.toFixed(1)
        }

        if (successMsg) {
          successMsg.style.display = 'block'
          setTimeout(() => {
            successMsg.style.display = 'none'
          }, 4000)
        }

        opinionForm.reset()
      })
    }

    // 3. Re-execute any inline <script> tags rendered within <article>
    const article = document.querySelector('article.prose')
    if (article) {
      const scripts = article.querySelectorAll('script')
      scripts.forEach((oldScript) => {
        const newScript = document.createElement('script')
        Array.from(oldScript.attributes).forEach((attr) => {
          newScript.setAttribute(attr.name, attr.value)
        })
        newScript.appendChild(document.createTextNode(oldScript.innerHTML))
        oldScript.parentNode?.replaceChild(newScript, oldScript)
      })
    }

    return () => {
      toolInputs.forEach((el) => {
        el.removeEventListener('input', updateTools)
      })
    }
  }, [])

  return null
}
