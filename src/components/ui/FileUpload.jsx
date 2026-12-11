import { useState, useRef } from 'react'
import { UploadCloud, X, FileText } from 'lucide-react'
import clsx from 'clsx'

export default function FileUpload({
  label = 'Upload files',
  accept = 'image/*,.pdf',
  maxSizeMb = 5,
  files = [],
  onChange,
  multiple = true,
}) {
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const handleFiles = (fileList) => {
    setError('')
    const incoming = Array.from(fileList || [])
    const valid = []
    for (const f of incoming) {
      if (f.size > maxSizeMb * 1024 * 1024) {
        setError(`"${f.name}" exceeds ${maxSizeMb} MB limit.`)
        continue
      }
      valid.push({
        id: `${f.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: f.name,
        size: f.size,
        type: f.type,
        preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : null,
      })
    }
    if (valid.length > 0) {
      onChange?.(multiple ? [...files, ...valid] : valid.slice(0, 1))
    }
  }

  const removeFile = (id) => {
    onChange?.(files.filter((f) => f.id !== id))
  }

  return (
    <div className="space-y-2">
      {label && <span className="block text-sm font-medium text-[var(--text)]">{label}</span>}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        className={clsx(
          'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors focus-ring',
          dragging
            ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-950/30'
            : 'border-[var(--border)] hover:border-primary-400 bg-[var(--surface-muted)]/40'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <UploadCloud size={26} className="mx-auto text-primary-600 dark:text-primary-400 mb-2" aria-hidden="true" />
        <p className="text-sm font-medium text-[var(--text)]">Click to upload or drag and drop</p>
        <p className="text-xs text-[var(--muted)] mt-0.5">Images or PDF up to {maxSizeMb} MB</p>
      </div>

      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

      {files.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          {files.map((f) => (
            <div
              key={f.id}
              className="flex items-center gap-2.5 p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)]"
            >
              {f.preview ? (
                <img src={f.preview} alt={f.name} className="w-10 h-10 rounded object-cover shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded bg-[var(--surface-muted)] flex items-center justify-center shrink-0">
                  <FileText size={16} className="text-[var(--muted)]" aria-hidden="true" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-[var(--text)] truncate">{f.name}</p>
                <p className="text-[11px] text-[var(--muted)] tabular-nums">{(f.size / 1024).toFixed(0)} KB</p>
              </div>
              <button
                type="button"
                onClick={() => removeFile(f.id)}
                aria-label={`Remove ${f.name}`}
                className="p-1 text-[var(--muted)] hover:text-red-600 rounded focus-ring"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
