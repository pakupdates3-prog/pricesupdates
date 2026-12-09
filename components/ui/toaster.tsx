'use client'

import { useToast } from '@/components/ui/use-toast'
import { X, CheckCircle, AlertTriangle, AlertCircle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

export { useToast }

export function Toaster() {
  const { toasts, dismiss } = useToast()

  return (
    <div className="fixed bottom-0 right-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]">
      {toasts.map(({ id, title, description, variant }) => {
        const icons = {
          default: <Info className="h-5 w-5 text-blue-500" />,
          success: <CheckCircle className="h-5 w-5 text-emerald-500" />,
          warning: <AlertTriangle className="h-5 w-5 text-amber-500" />,
          destructive: <AlertCircle className="h-5 w-5 text-rose-500" />,
        }

        const borderColors = {
          default: 'border-border bg-background text-foreground',
          success: 'border-emerald-500/30 bg-emerald-50/90 text-emerald-950 dark:bg-emerald-950/80 dark:text-emerald-100',
          warning: 'border-amber-500/30 bg-amber-50/90 text-amber-950 dark:bg-amber-950/80 dark:text-amber-100',
          destructive: 'border-destructive/30 bg-rose-50/90 text-rose-950 dark:bg-rose-950/80 dark:text-rose-100',
        }

        const selectedVariant = variant || 'default'

        return (
          <div
            key={id}
            className={cn(
              'pointer-events-auto relative mb-3 flex w-full items-start justify-between space-x-3 overflow-hidden rounded-lg border p-4 shadow-lg transition-all animate-in slide-in-from-bottom-5',
              borderColors[selectedVariant]
            )}
          >
            <div className="flex items-start space-x-3">
              <span className="mt-0.5 shrink-0">{icons[selectedVariant]}</span>
              <div className="grid gap-1">
                {title && <div className="text-sm font-semibold">{title}</div>}
                {description && (
                  <div className="text-xs opacity-90 leading-relaxed">{description}</div>
                )}
              </div>
            </div>
            <button
              onClick={() => dismiss(id)}
              className="rounded-md p-1 opacity-70 transition-opacity hover:opacity-100 focus:outline-none"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
