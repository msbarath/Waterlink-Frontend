import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MapPin, Clock, Briefcase, Phone, Mail, CheckCircle, XCircle, AlertCircle, ShieldCheck } from 'lucide-react'
import { useAsync, useDocumentTitle } from '@/hooks'
import { providerService } from '@/services/categoryService'
import { reviewService } from '@/services'
import { CATEGORIES } from '@/data/categories'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import Rating from '@/components/ui/Rating'
import Tabs from '@/components/ui/Tabs'
import ProgressBar from '@/components/ui/ProgressBar'
import { SkeletonCard } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { VERIFICATION_STATUS_COLORS, VERIFICATION_STATUS_LABELS, ROUTES } from '@/constants'
import { formatDate } from '@/utils'

const docIcon = (status) =>
  status === 'verified' ? (
    <CheckCircle size={15} className="text-emerald-500" aria-hidden="true" />
  ) : status === 'pending' ? (
    <AlertCircle size={15} className="text-amber-500" aria-hidden="true" />
  ) : (
    <XCircle size={15} className="text-red-500" aria-hidden="true" />
  )

export default function ProviderProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [tab, setTab] = useState('about')

  const { data: provider, loading, error, refetch } = useAsync(() => providerService.getById(id), [id])
  const { data: reviews = [] } = useAsync(() => reviewService.getByProvider(id), [id])

  useDocumentTitle(provider?.name || 'Provider Profile')

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    )
  }
  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <EmptyState variant="error" title="Could not load provider" description={error} onRetry={refetch} />
      </div>
    )
  }
  if (!provider) return <EmptyState title="Provider not found" />

  const providerCats = CATEGORIES.filter((c) => provider.categories?.includes(c.slug))
  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: (reviews || []).filter((r) => Math.round(r.rating) === star).length,
  }))

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Cover Header */}
      <Card className="overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-primary-700 via-primary-600 to-teal-600 water-grid-pattern" />
        <div className="p-6 -mt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <Avatar name={provider.name} size="xl" className="ring-4 ring-[var(--surface)]" />
            <div className="pt-8 sm:pt-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-[var(--text)]">{provider.name}</h1>
                {provider.sponsored && <Badge label="Sponsored" color="blue" dot={false} />}
                <Badge
                  label={VERIFICATION_STATUS_LABELS[provider.verificationStatus]}
                  color={VERIFICATION_STATUS_COLORS[provider.verificationStatus]}
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--muted)] mt-1.5">
                <span className="inline-flex items-center gap-1"><MapPin size={13} aria-hidden="true" /> {provider.city}, {provider.state}</span>
                <span className="inline-flex items-center gap-1"><Rating value={provider.rating} showValue /> ({provider.reviewCount} reviews)</span>
                <span className="inline-flex items-center gap-1"><Clock size={13} aria-hidden="true" /> Responds in {provider.responseTime}</span>
                <span className="inline-flex items-center gap-1 tabular-nums"><Briefcase size={13} aria-hidden="true" /> {provider.completedJobs} jobs</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <Tabs
            active={tab}
            onChange={setTab}
            tabs={[
              { value: 'about', label: 'About' },
              { value: 'services', label: 'Services', count: providerCats.length },
              { value: 'reviews', label: 'Reviews', count: reviews.length },
              { value: 'documents', label: 'Documents', count: provider.documents?.length || 0 },
            ]}
          />

          {tab === 'about' && (
            <Card className="p-6 space-y-4">
              <h2 className="font-semibold text-[var(--text)]">About {provider.name}</h2>
              <p className="text-sm text-[var(--muted)] leading-relaxed">{provider.description}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--border)] text-sm">
                <div className="flex items-center gap-2 text-[var(--muted)]"><Phone size={14} aria-hidden="true" /> {provider.phone}</div>
                <div className="flex items-center gap-2 text-[var(--muted)]"><Mail size={14} aria-hidden="true" /> {provider.email}</div>
                <div className="text-[var(--muted)]">Experience: <strong className="text-[var(--text)]">{provider.experience} years</strong></div>
                <div className="text-[var(--muted)]">Member since: <strong className="text-[var(--text)]">{formatDate(provider.joinedDate)}</strong></div>
              </div>
              <div className="pt-2">
                <p className="text-xs font-semibold text-[var(--muted)] uppercase mb-2">Service Areas</p>
                <div className="flex flex-wrap gap-1.5">
                  {provider.serviceAreas.map((area) => (
                    <Badge key={area} label={area} color="gray" dot={false} />
                  ))}
                </div>
              </div>
            </Card>
          )}

          {tab === 'services' && (
            <div className="space-y-3">
              {providerCats.map((cat) => (
                <Card key={cat.id} className="p-5 space-y-2">
                  <h3 className="font-semibold text-[var(--text)]">{cat.name}</h3>
                  <p className="text-xs text-[var(--muted)]">{cat.description}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {cat.subServices.map((s) => (
                      <Badge key={s.id} label={s.name} color="blue" dot={false} />
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          )}

          {tab === 'reviews' && (
            <Card className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center pb-5 border-b border-[var(--border)]">
                <div className="text-center sm:text-left">
                  <div className="text-4xl font-bold text-[var(--text)] tabular-nums">{provider.rating}</div>
                  <Rating value={provider.rating} size={15} />
                  <p className="text-xs text-[var(--muted)] mt-1">{reviews.length} verified reviews</p>
                </div>
                <div className="sm:col-span-2 space-y-2">
                  {ratingCounts.map((rc) => (
                    <div key={rc.star} className="flex items-center gap-3 text-xs">
                      <span className="w-8 text-[var(--muted)] tabular-nums">{rc.star} ★</span>
                      <div className="flex-1">
                        <ProgressBar value={rc.count} max={Math.max(1, reviews.length)} showValue={false} color="amber" />
                      </div>
                      <span className="w-6 text-right text-[var(--muted)] tabular-nums">{rc.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {reviews.length === 0 ? (
                <EmptyState title="No reviews yet" description="Reviews appear once customers confirm completed bookings." />
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {reviews.map((rv) => (
                    <div key={rv.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Rating value={rv.rating} size={13} />
                        <span className="text-xs text-[var(--muted)]">{formatDate(rv.createdAt)}</span>
                      </div>
                      <p className="text-sm text-[var(--text)]">{rv.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === 'documents' && (
            <Card className="p-6 space-y-4">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--surface-muted)] text-xs text-[var(--muted)]">
                <ShieldCheck size={16} className="text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Verification status reflects WaterLink&apos;s independent review of business registration, trade licenses, and insurance. Paid plans never bypass verification.
                </span>
              </div>
              <div className="divide-y divide-[var(--border)]">
                {provider.documents.map((doc) => (
                  <div key={doc.name} className="py-3 flex items-center justify-between text-sm">
                    <span className="font-medium text-[var(--text)]">{doc.name}</span>
                    <span className="inline-flex items-center gap-1.5 capitalize text-xs text-[var(--muted)]">
                      {docIcon(doc.status)} {doc.status}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Sticky Request Quotation Card */}
        <Card className="p-5 space-y-4 lg:sticky lg:top-24">
          <h2 className="font-semibold text-[var(--text)]">Request a Quotation</h2>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Share your service details and receive a tailored quote from {provider.name} within {provider.responseTime}.
          </p>
          <Button
            fullWidth
            onClick={() => navigate(ROUTES.CUSTOMER_NEW_REQUEST, { state: { providerId: id, categoryId: provider.categories?.[0] } })}
          >
            Request Quotation
          </Button>
          <p className="text-[11px] text-center text-[var(--muted)]">
            Free to request &bull; No obligation to book
          </p>
        </Card>
      </div>
    </div>
  )
}
