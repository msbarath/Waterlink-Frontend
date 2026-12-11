import { useState } from 'react'
import { X, Plus } from 'lucide-react'

export default function TagInput({ label, tags = [], onChange, placeholder = 'Add item and press Enter...' }) {
  const [input, setInput] = useState('')

  const addTag = () => {
    const trimmed = input.trim()
    if (!trimmed || tags.includes(trimmed)) {
      setInput('')
      return
    }
    onChange?.([...tags, trimmed])
    setInput('')
  }

  return (
    <div className="space-y-2">
      {label && <span className="block text-sm font-medium text-[var(--text)]">{label}</span>}
      <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] focus-within:ring-2 focus-within:ring-primary-500">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300"
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange?.(tags.filter((t) => t !== tag))}
              aria-label={`Remove ${tag}`}
              className="hover:text-red-600 focus:outline-none"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addTag()
            }
          }}
          placeholder={placeholder}
          aria-label={label || 'Add tag'}
          className="flex-1 min-w-[140px] bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none px-1 py-0.5"
        />
        {input.trim() && (
          <button
            type="button"
            onClick={addTag}
            aria-label="Add tag"
            className="p-1 rounded bg-primary-600 text-white hover:bg-primary-700"
          >
            <Plus size={13} />
          </button>
        )}
      </div>
    </div>
  )
}
