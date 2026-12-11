import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import clsx from 'clsx'

export default function Accordion({ items = [], defaultOpen = 0 }) {
  const [openIdx, setOpenIdx] = useState(defaultOpen)

  return (
    <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx
        return (
          <div key={item.id || idx}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-muted)]/60 transition-colors focus-ring"
            >
              <span>{item.question || item.title}</span>
              <ChevronDown
                size={16}
                className={clsx('shrink-0 text-[var(--muted)] transition-transform duration-200', isOpen && 'rotate-180')}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-4 text-sm text-[var(--muted)] leading-relaxed">
                {item.answer || item.content}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
