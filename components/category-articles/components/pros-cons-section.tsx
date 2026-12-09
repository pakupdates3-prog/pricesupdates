import React from 'react'
import { CheckCircle2, AlertTriangle } from 'lucide-react'

interface ProsConsSectionProps {
  prosTitle?: string
  consTitle?: string
  pros: string[]
  cons: string[]
}

export function ProsConsSection({
  prosTitle = 'What to know',
  consTitle = 'Keep in mind',
  pros,
  cons,
}: ProsConsSectionProps) {
  if ((!pros || pros.length === 0) && (!cons || cons.length === 0)) {
    return null
  }

  return (
    <section id="pros-cons" className="proscons-wrap article-section">
      <div className="proscons-heading">
        <h3>Pros &amp; Cons</h3>
      </div>
      <div className="proscons-grid">
        <div className="pro-box">
          <h4>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{prosTitle}</span>
          </h4>
          <ul className="proscons-list">
            {pros.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="con-box">
          <h4>
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{consTitle}</span>
          </h4>
          <ul className="proscons-list">
            {cons.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
