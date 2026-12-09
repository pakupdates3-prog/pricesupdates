import React from 'react'
import { HelpCircle } from 'lucide-react'

interface NativeFaqSectionProps {
  faqs: Array<{
    question: string
    answer: string
  }>
}

export function NativeFaqSection({ faqs }: NativeFaqSectionProps) {
  if (!faqs || faqs.length === 0) return null

  return (
    <section id="faqs" className="article-section">
      <div className="flex items-center gap-2 mb-4">
        <HelpCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
          Frequently Asked Questions
        </h2>
      </div>

      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {faqs.map((faq, idx) => (
          <details key={idx} className="faq-item group" open={idx === 0}>
            <summary className="faq-summary list-none flex items-center justify-between py-3 font-semibold text-slate-900 dark:text-slate-100 cursor-pointer">
              <span>{faq.question}</span>
              <span className="text-blue-600 dark:text-blue-400 transition-transform group-open:rotate-180 text-sm">
                ▼
              </span>
            </summary>
            <div className="faq-body pb-3 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              <p className="m-0">{faq.answer}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
