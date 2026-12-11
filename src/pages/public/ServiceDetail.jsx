import { useState, useMemo } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { MapPin, Clock, Briefcase, LayoutGrid, List, Scale } from 'lucide-react'
import { useAsync, useDocumentTitle } from '@/hooks'
import { categoryService, providerService } from '@/services/categoryService'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import Rating from '@/components/ui/Rating'
import Select from '@/components/ui/Select'
import Switch from '@/components/ui/Switch'
import FilterPanel from '@/components/ui/FilterPanel'
import Pagination from '@/components/ui/Pagination'
import Drawer from '@/components/ui/Drawer'
import { SkeletonCard } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import { VERIFICATION_STATUS_COLORS, VERIFICATION_STATUS_LABELS, VERIFICATION_STATUSES, ROUTES } from '@/constants'
import { paginate } from '@/utils'
import clsx from 'clsx'

export default function ServiceDetail() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const { data: category, loading: catLoading, error: catError, refetch: refetchCat } = useAsync(
    () => categoryService.getBySlug(slug),
    [slug]
  )
  const { data: providers = [], loading: provLoading, error: provError, refetch: refetchProv } = useAsync(
    () => providerService.getByCategory(slug),
    [slug]
  )

  useDocumentTitle(category?.name || 'Service Details')

  const [city, setCity] = useState(searchParams.get('city') || '')
  const [minRating, setMinRating] = useState('0')
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [potableOnly, setPotableOnly] = useState(false)
  const [sortBy, setSortBy] = useState('rating')
  const [viewMode, setViewMode] = useState('grid')
  const [page, setPage] = useState(1)
  const [compareIds, setCompareIds] = useState([])
  const [compareOpen, setCompareOpen] = useState(false)

  const cities = useMemo(() => {
    const set = new Set((providers || []).map((p) => p.city).filter(Boolean))
    return Array.from(set).map((c) => ({ value: c, label: c }))
  }, [providers])

  const filtered = useMemo(() => {
    let list = [...(providers || [])]
    if (city) list = list.filter((p) => p.city.toLowerCase().includes(city.toLowerCase()))
    if (Number(minRating) > 0) list = list.filter((p) => p.rating >= Number(minRating))
    if (verifiedOnly) list = list.filter((p) => p.verificationStatus === VERIFICATION_STATUSES.VERIFIED)
    if (potableOnly && slug === 'tanker-supply') {
      list = list.filter((p) => p.sponsored || p.rating >= 4.5)
    }
    list.sort((a, b) => {
      if (a.sponsored !== b.sponsored) return a.sponsored ? -1 : 1
      if (sortBy === 'reviews') return (b.reviewCount || 0) - (a.reviewCount || 0)
      if (sortBy === 'jobs') return (b.completedJobs || 0) - (a.completedJobs || 0)
      return (b.rating || 0) - (a.rating || 0)
    })
    return list
  }, [providers, city, minRating, verifiedOnly, potableOnly, sortBy, slug])

  const { data: paged, total, pages } = paginate(filtered, page, 6)
  const compareProviders = (providers || []).filter((p) => compareIds.includes(p.id))

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    )
  }

  const resetFilters = () => {
    setCity('')
    setMinRating('0')
    setVerifiedOnly(false)
    setPotableOnly(false)
    setPage(1)
  }

  if (catLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <SkeletonCard />
      </div>
    )
  }
  if (catError) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <EmptyState variant="error" title="Failed to load service" description={catError} onRetry={refetchCat} />
      </div>
    )
  }
  if (!category) return <EmptyState title="Service not found" />

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <PageHeader
        breadcrumbs={[{ label: 'Services', to: ROUTES.SERVICES }, { label: category.name }]}
        title={category.name}
        description={category.description}
        actions={
          <Button onClick={() => navigate(ROUTES.CUSTOMER_NEW_REQUEST, { state: { categoryId: slug } })}>
            Request This Service
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {category.subServices.map((s) => (
          <span
            key={s.id}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-50 dark:bg-primary-950/50 text-primary-700 dark:text-primary-300 rounded-full text-xs font-medium border border-primary-200 dark:border-primary-800"
          >
            {s.name}
            {s.potable && (
              <span className="text-[10px] bg-teal-100 dark:bg-teal-900 text-teal-800 dark:text-teal-200 px-1.5 py-0.5 rounded-full">
                Potable
              </span>
            )}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div className="lg:col-span-1">
          <FilterPanel onReset={resetFilters}>
            <Select
              label="City"
              placeholder="All cities"
              options={cities}
              value={city}
              onChange={(e) => {
                setCity(e.target.value)
                setPage(1)
              }}
            />
            <Select
              label="Minimum Rating"
              options={[
                { value: '0', label: 'Any rating' },
                { value: '4', label: '4.0+ stars' },
                { value: '4.5', label: '4.5+ stars' },
              ]}
              value={minRating}
              onChange={(e) => {
                setMinRating(e.target.value)
                setPage(1)
              }}
            />
            <Switch
              label="Verified only"
              description="Document-checked providers"
              checked={verifiedOnly}
              onChange={(v) => {
                setVerifiedOnly(v)
                setPage(1)
              }}
            />
            {slug === 'tanker-supply' && (
              <Switch
                label="Potable supply"
                description="Drinking water tankers"
                checked={potableOnly}
                onChange={(v) => {
                  setPotableOnly(v)
                  setPage(1)
                }}
              />
            )}
          </FilterPanel>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[var(--muted)] tabular-nums">{total} providers available</p>
            <div className="flex items-center gap-2">
              {compareIds.length > 0 && (
                <Button size="sm" variant="teal" leftIcon={Scale} onClick={() => setCompareOpen(true)}>
                  Compare ({compareIds.length})
                </Button>
              )}
              <select
                aria-label="Sort providers"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] focus-ring"
              >
                <option value="rating">Highest Rated</option>
                <option value="reviews">Most Reviewed</option>
                <option value="jobs">Most Completed Jobs</option>
              </select>
              <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={clsx('p-1.5 rounded-md', viewMode === 'grid' ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400' : 'text-[var(--muted)]')}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={clsx('p-1.5 rounded-md', viewMode === 'list' ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400' : 'text-[var(--muted)]')}
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>

          {provLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : provError ? (
            <EmptyState variant="error" title="Could not load providers" description={provError} onRetry={refetchProv} />
          ) : paged.length === 0 ? (
            <EmptyState title="No providers match your filters" description="Try relaxing your filters." action={resetFilters} actionLabel="Reset filters" />
          ) : (
            <div className={clsx(viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3')}>
              {paged.map((p) => {
                const isCompared = compareIds.includes(p.id)
                return (
                  <Card key={p.id} hoverable className="p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <Avatar name={p.name} size="md" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-[var(--text)] truncate">{p.name}</h3>
                              {p.sponsored && <Badge label="Sponsored" color="blue" dot={false} />}
                            </div>
                            <p className="flex items-center gap-1 text-xs text-[var(--muted)] mt-0.5">
                              <MapPin size={12} aria-hidden="true" /> {p.city}, {p.state}
                            </p>
                          </div>
                        </div>
                        <Badge
                          label={VERIFICATION_STATUS_LABELS[p.verificationStatus]}
                          color={VERIFICATION_STATUS_COLORS[p.verificationStatus]}
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--muted)]">
                        <span className="inline-flex items-center gap-1">
                          <Rating value={p.rating} showValue /> ({p.reviewCount})
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} aria-hidden="true" /> {p.responseTime}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Briefcase size={12} aria-hidden="true" /> {p.completedJobs} jobs
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
                      <label className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isCompared}
                          onChange={() => toggleCompare(p.id)}
                          className="accent-primary-600"
                        />
                        Compare
                      </label>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => navigate(`/providers/${p.id}`)}>
                          Profile
                        </Button>
                        {p.verificationStatus === VERIFICATION_STATUSES.VERIFIED && (
                          <Button
                            size="sm"
                            onClick={() => navigate(ROUTES.CUSTOMER_NEW_REQUEST, { state: { categoryId: slug, providerId: p.id } })}
                          >
                            Request Quote
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}

          <Pagination page={page} totalPages={pages} totalItems={total} onPageChange={setPage} />
        </div>
      </div>

      <Drawer open={compareOpen} onClose={() => setCompareOpen(false)} title="Compare Providers">
        {compareProviders.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">Select up to 3 providers to compare.</p>
        ) : (
          <div className="space-y-4">
            {compareProviders.map((p) => (
              <Card key={p.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-[var(--text)]">{p.name}</span>
                  <Badge
                    label={VERIFICATION_STATUS_LABELS[p.verificationStatus]}
                    color={VERIFICATION_STATUS_COLORS[p.verificationStatus]}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-[var(--muted)]">
                  <span>City: <strong className="text-[var(--text)]">{p.city}</strong></span>
                  <span>Rating: <strong className="text-[var(--text)]">{p.rating} ({p.reviewCount})</strong></span>
                  <span>Response: <strong className="text-[var(--text)]">{p.responseTime}</strong></span>
                  <span>Completed: <strong className="text-[var(--text)]">{p.completedJobs} jobs</strong></span>
                </div>
                <Button size="sm" variant="outline" fullWidth onClick={() => navigate(`/providers/${p.id}`)}>
                  View Full Profile
                </Button>
              </Card>
            ))}
          </div>
        )}
      </Drawer>
    </div>
  )
}
