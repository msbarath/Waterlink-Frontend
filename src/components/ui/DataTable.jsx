import { useState, useMemo } from 'react'
import { ChevronUp, ChevronDown, ChevronsUpDown, Search, Download, Columns3, AlignJustify } from 'lucide-react'
import Button from './Button'
import { SkeletonTable } from './Skeleton'
import EmptyState from './EmptyState'
import clsx from 'clsx'

export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  error = null,
  onRetry,
  searchable = true,
  searchKeys = [],
  filters = [],
  exportable = false,
  exportFilename = 'waterlink-export.csv',
  selectable = false,
  onSelectionChange,
  pageSize = 10,
  emptyTitle = 'No records found',
  emptyDescription,
}) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState(null)
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)
  const [dense, setDense] = useState(false)
  const [activeFilters, setActiveFilters] = useState({})
  const [hiddenCols, setHiddenCols] = useState(() => new Set())
  const [showColMenu, setShowColMenu] = useState(false)
  const [selectedIds, setSelectedIds] = useState(() => new Set())

  const visibleColumns = useMemo(
    () => columns.filter((col, idx) => !hiddenCols.has(`${col.key}-${idx}`)),
    [columns, hiddenCols]
  )

  const filtered = useMemo(() => {
    let rows = Array.isArray(data) ? data : []
    if (search && searchKeys.length) {
      const q = search.toLowerCase()
      rows = rows.filter((r) => searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(q)))
    }
    Object.entries(activeFilters).forEach(([k, v]) => {
      if (v) rows = rows.filter((r) => String(r[k]) === String(v))
    })
    if (sortKey) {
      rows = [...rows].sort((a, b) => {
        const av = a[sortKey] ?? ''
        const bv = b[sortKey] ?? ''
        if (av === bv) return 0
        return sortDir === 'asc' ? (av > bv ? 1 : -1) : av < bv ? 1 : -1
      })
    }
    return rows
  }, [data, search, searchKeys, activeFilters, sortKey, sortDir])

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else {
      setSortKey(key)
      setSortDir('asc')
    }
    setPage(1)
  }

  const toggleSelectAll = () => {
    if (selectedIds.size === paged.length) {
      setSelectedIds(new Set())
      onSelectionChange?.([])
    } else {
      const next = new Set(paged.map((r, i) => r.id ?? i))
      setSelectedIds(next)
      onSelectionChange?.(paged)
    }
  }

  const toggleSelectRow = (row, idx) => {
    const rowId = row.id ?? idx
    const next = new Set(selectedIds)
    if (next.has(rowId)) next.delete(rowId)
    else next.add(rowId)
    setSelectedIds(next)
    onSelectionChange?.(paged.filter((r, i) => next.has(r.id ?? i)))
  }

  const handleExportCsv = () => {
    const headers = visibleColumns.map((c) => `"${c.label}"`).join(',')
    const lines = filtered.map((row) =>
      visibleColumns.map((c) => `"${String(row[c.key] ?? '').replace(/"/g, '""')}"`).join(',')
    )
    const blob = new Blob([[headers, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = exportFilename
    a.click()
    URL.revokeObjectURL(url)
  }

  const SortIcon = ({ col }) => {
    if (!col.sortable) return null
    if (sortKey !== col.key) return <ChevronsUpDown size={12} className="text-[var(--muted)]" aria-hidden="true" />
    return sortDir === 'asc' ? <ChevronUp size={12} aria-hidden="true" /> : <ChevronDown size={12} aria-hidden="true" />
  }

  return (
    <div className="space-y-3">
      {(searchable || filters.length > 0 || exportable || columns.length > 3) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[200px]">
            {searchable && (
              <div className="relative w-full sm:max-w-xs">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Search..."
                  aria-label="Search table"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                  className="w-full pl-8 pr-3 py-2 text-sm border border-[var(--border)] rounded-lg focus-ring bg-[var(--surface)] text-[var(--text)] placeholder:text-[var(--muted)]"
                />
              </div>
            )}
            {filters.map((f) => (
              <select
                key={f.key}
                aria-label={f.label}
                value={activeFilters[f.key] || ''}
                onChange={(e) => {
                  setActiveFilters((prev) => ({ ...prev, [f.key]: e.target.value }))
                  setPage(1)
                }}
                className="px-2.5 py-2 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] focus-ring"
              >
                <option value="">All {f.label}</option>
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ))}
          </div>

          <div className="flex items-center gap-1.5 relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDense((d) => !d)}
              title={dense ? 'Comfortable density' : 'Compact density'}
              aria-label="Toggle table density"
            >
              <AlignJustify size={14} aria-hidden="true" />
            </Button>
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowColMenu((s) => !s)}
                aria-label="Toggle columns"
                aria-expanded={showColMenu}
              >
                <Columns3 size={14} aria-hidden="true" />
              </Button>
              {showColMenu && (
                <div className="absolute right-0 mt-1 w-48 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-lg p-2 z-30 space-y-1">
                  {columns.map((col, idx) => {
                    const id = `${col.key}-${idx}`
                    const checked = !hiddenCols.has(id)
                    return (
                      <label key={id} className="flex items-center gap-2 px-2 py-1 text-xs rounded hover:bg-[var(--surface-muted)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = new Set(hiddenCols)
                            if (checked) next.add(id)
                            else next.delete(id)
                            setHiddenCols(next)
                          }}
                        />
                        <span>{col.label}</span>
                      </label>
                    )
                  })}
                </div>
              )}
            </div>
            {exportable && (
              <Button variant="outline" size="sm" leftIcon={Download} onClick={handleExportCsv}>
                CSV
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full text-sm">
          <thead className="bg-[var(--surface-muted)] border-b border-[var(--border)] sticky top-0 z-10">
            <tr>
              {selectable && (
                <th className="w-10 px-3 py-3 text-left">
                  <input
                    type="checkbox"
                    aria-label="Select all rows"
                    checked={paged.length > 0 && selectedIds.size === paged.length}
                    onChange={toggleSelectAll}
                  />
                </th>
              )}
              {visibleColumns.map((col, idx) => (
                <th
                  key={`${col.key}-${idx}`}
                  className={clsx(
                    'px-4 py-3 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wide',
                    col.sortable && 'cursor-pointer select-none hover:text-[var(--text)]'
                  )}
                  onClick={col.sortable ? () => toggleSort(col.key) : undefined}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    <SortIcon col={col} />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {loading ? (
              <tr>
                <td colSpan={visibleColumns.length + (selectable ? 1 : 0)} className="p-4">
                  <SkeletonTable rows={5} />
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={visibleColumns.length + (selectable ? 1 : 0)}>
                  <EmptyState variant="error" title="Failed to load data" description={error} onRetry={onRetry} />
                </td>
              </tr>
            ) : paged.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + (selectable ? 1 : 0)}>
                  <EmptyState title={emptyTitle} description={emptyDescription} />
                </td>
              </tr>
            ) : (
              paged.map((row, i) => {
                const rowId = row.id ?? i
                return (
                  <tr key={rowId} className="hover:bg-[var(--surface-muted)]/60 transition-colors">
                    {selectable && (
                      <td className="px-3 py-2.5">
                        <input
                          type="checkbox"
                          aria-label={`Select row ${i + 1}`}
                          checked={selectedIds.has(rowId)}
                          onChange={() => toggleSelectRow(row, i)}
                        />
                      </td>
                    )}
                    {visibleColumns.map((col, idx) => (
                      <td
                        key={`${col.key}-${idx}`}
                        className={clsx('px-4 text-[var(--text)]', dense ? 'py-2 text-xs' : 'py-3')}
                      >
                        {col.render ? col.render(row[col.key], row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile responsive card list */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <SkeletonTable rows={4} />
        ) : error ? (
          <EmptyState variant="error" title="Failed to load data" description={error} onRetry={onRetry} />
        ) : paged.length === 0 ? (
          <EmptyState title={emptyTitle} description={emptyDescription} />
        ) : (
          paged.map((row, i) => (
            <div
              key={row.id ?? i}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-2 shadow-xs"
            >
              {visibleColumns.map((col, idx) => (
                <div key={`${col.key}-${idx}`} className="flex items-start justify-between gap-3 text-sm">
                  <span className="text-xs font-medium text-[var(--muted)] shrink-0">{col.label}</span>
                  <span className="text-right text-[var(--text)]">
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </span>
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-between text-sm text-[var(--muted)] pt-1">
          <span className="tabular-nums">{filtered.length} records</span>
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
              Prev
            </Button>
            <span className="px-2 tabular-nums">
              {page} / {pages}
            </span>
            <Button variant="outline" size="sm" disabled={page === pages} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
