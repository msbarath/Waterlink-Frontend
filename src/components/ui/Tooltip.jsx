import { useState } from 'react'
import clsx from 'clsx'

export default function Tooltip({ content, children, position = 'top' }) {
  const [visible, setVisible] = useState(false)
  if (!content) return children

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          role="tooltip"
          className={clsx(
            'absolute z-50 px-2.5 py-1 text-xs font-medium text-white bg-slate-900 dark:bg-slate-700 rounded-md shadow-md whitespace-nowrap pointer-events-none',
            position === 'top' && 'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
            position === 'bottom' && 'top-full left-1/2 -translate-x-1/2 mt-1.5'
          )}
        >
          {content}
        </span>
      )}
    </span>
  )
}
