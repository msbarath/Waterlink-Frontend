import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Truck, Drill, Wrench, Gauge, Sparkles, Filter, FlaskConical, Factory, CloudRain, Building2, ArrowRight,
} from 'lucide-react'
import { useAsync, useDocumentTitle } from '@/hooks'
import { categoryService } from '@/services/categoryService'
import Card from '@/components/ui/Card'
import SearchInput from '@/components/ui/SearchInput'
import { SkeletonCard } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'

const ICON_MAP = { Truck, Drill, Wrench, Gauge, Sparkles, Filter, FlaskConical, Factory, CloudRain, Building2 }

export default function Services() {
  useDocumentTitle('Water Services')
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const { data: categories = [], loading, error, refetch } = useAsync(() => categoryService.getAll(), [], {
    cacheKey: 'categories',
  })

  const filtered = useMemo(() => {
    if (!query.trim()) return categories || []
    const q = query.toLowerCase()
    return (categories || []).filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.subServices.some((s) => s.name.toLowerCase().includes(q))
    )
  }, [categories, query])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <PageHeader
        title="Water Services"
        description="Browse all 10 service categories and find verified providers in your city."
        actions={
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search tanker, borewell, RO..."
            className="w-full sm:w-72"
          />
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : error ? (
        <EmptyState variant="error" title="Could not load services" description={error} onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState title="No matching services" description="Try another search term." action={() => setQuery('')} actionLabel="Clear search" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || Wrench
            return (
              <Card
                key={cat.id}
                hoverable
                className="p-6 cursor-pointer group"
                onClick={() => navigate(`/services/${cat.slug}`)}
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary-50 dark:bg-primary-950/50 rounded-xl shrink-0 group-hover:bg-primary-600 transition-colors">
                    <Icon size={22} className="text-primary-600 dark:text-primary-400 group-hover:text-white" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-[var(--text)] mb-1">{cat.name}</h2>
                    <p className="text-sm text-[var(--muted)] mb-3 line-clamp-2">{cat.description}</p>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {cat.subServices.slice(0, 3).map((s) => (
                        <span
                          key={s.id}
                          className="text-xs bg-[var(--surface-muted)] text-[var(--muted)] px-2 py-0.5 rounded-full"
                        >
                          {s.name}
                        </span>
                      ))}
                      {cat.subServices.length > 3 && (
                        <span className="text-xs text-[var(--muted)]">+{cat.subServices.length - 3} more</span>
                      )}
                    </div>
                    <span className="text-sm text-primary-600 dark:text-primary-400 font-medium inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                      View Providers <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
