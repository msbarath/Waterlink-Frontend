import clsx from 'clsx'
import { Check } from 'lucide-react'

export default function Stepper({ steps, current }) {
  return (
    <nav aria-label="Progress" className="flex items-center justify-center">
      {steps.map((step, i) => {
        const done = i < current
        const active = i === current
        return (
          <div key={step} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                aria-current={active ? 'step' : undefined}
                className={clsx(
                  'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors',
                  done && 'bg-primary-600 border-primary-600 text-white dark:bg-primary-500 dark:border-primary-500',
                  active && 'border-primary-600 text-primary-600 bg-[var(--surface)] dark:border-primary-400 dark:text-primary-400',
                  !done && !active && 'border-[var(--border)] text-[var(--muted)] bg-[var(--surface)]'
                )}
              >
                {done ? <Check size={14} aria-hidden="true" /> : i + 1}
              </div>
              <span
                className={clsx(
                  'text-xs mt-1.5 font-medium hidden sm:block whitespace-nowrap',
                  active
                    ? 'text-primary-600 dark:text-primary-400'
                    : done
                    ? 'text-[var(--text)]'
                    : 'text-[var(--muted)]'
                )}
              >
                {step}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={clsx(
                  'h-0.5 w-10 sm:w-20 mx-1.5 sm:mb-5 transition-colors',
                  i < current ? 'bg-primary-600 dark:bg-primary-500' : 'bg-[var(--border)]'
                )}
              />
            )}
          </div>
        )
      })}
    </nav>
  )
}
