import { useState, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { useDebounce } from '@/hooks'
import clsx from 'clsx'

export default function SearchInput({
  value = '',
  onChange,
  placeholder = 'Search...',
  delayMs = 300,
  className,
  ariaLabel = 'Search',
}) {
  const [local, setLocal] = useState(value)
  const debounced = useDebounce(local, delayMs)

  useEffect(() => {
    setLocal(value)
  }, [value])

  useEffect(() => {
    if (debounced !== value) {
      onChange?.(debounced)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  return (
    <div className={clsx('relative', className)}>
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none" aria-hidden="true" />
      <input
        type="search"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--muted)] focus-ring"
      />
      {local && (
        <button
          type="button"
          onClick={() => {
            setLocal('')
            onChange?.('')
          }}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[var(--muted)] hover:text-[var(--text)] rounded focus-ring"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}
