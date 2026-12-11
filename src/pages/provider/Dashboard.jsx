import { lazy, Suspense } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, BookOpen, TrendingUp, Percent, ArrowRight } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { enquiryService, bookingService, paymentService } from '@/services'
import { providerService } from '@/services/categoryService'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import StatCard from '@/components/ui/StatCard'
import ProgressBar from '@/components/ui/ProgressBar'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS, ROUTES } from '@/constants'
import { formatCurrency, formatDate } from '@/utils'

const EarningsChart = lazy(() =>
  import('recharts').then((m) => ({
    default: function EarningsChartInner({ data }) {
      const { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } = m
      return (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--muted)' }} />
            <YAxis tick={{ fontSize: 12, fill: 'var(--muted)' }} />
            <Tooltip formatter={(v) => formatCurrency(v)} />
            <Area type="monotone" dataKey="earnings" stroke="#0d9488" fill="#14b8a6" fillOpacity={0.2} />
          </AreaChart>
        </ResponsiveContainer>
      )
    },
  }))
)

const MONTHLY = [
  { month: 'Jan', earnings: 18000 },
  { month: 'Feb', earnings: 24000 },
  { month: 'Mar', earnings: 31000 },
  { month: 'Apr', earnings: 28000 },
  { month: 'May', earnings: 42000 },
  { month: 'Jun', earnings: 38000 },
]

export default function ProviderDashboard() {
  useDocumentTitle('Provider Dashboard')
  const { user } = useAuth()
  const navigate = useNavigate()
  const pid = user.providerId || user.id

  const { data: provider } = useAsync(() => providerService.getById(pid), [pid])
  const { data: enquiries = [], loading: eLoading, error, refetch } = useAsync(() => enquiryService.getAll(pid), [pid])
  const { data: bookings = [], loading: bLoading } = useAsync(() => bookingService.getByProvider(pid), [pid])
  const { data: payments = [] } = useAsync(() => paymentService.getByProvider(pid), [pid])

  const netEarned = (payments || []).filter((p) => p.status === 'paid').reduce((s, p) => s + (p.netSettlement || p.amount), 0)
  const quotedCount = (enquiries || []).filter((e) => e.myQuotation).length
  const conversionPct = quotedCount > 0 ? Math.min(100, Math.round(((bookings?.length || 0) / quotedCount) * 100)) : 0

  const completeness = provider
    ? [provider.name, provider.phone, provider.city, provider.description, provider.serviceAreas?.length].filter(Boolean).length * 20
    : 60

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user.name}`}
        description="Manage incoming enquiries, active bookings, and settlements."
        actions={
          <Button rightIcon={ArrowRight} onClick={() => navigate(ROUTES.PROVIDER_ENQUIRIES)}>
            Open Enquiries Inbox
          </Button>
        }
      />

      {error && <EmptyState variant="error" title="Could not load dashboard" description={error} onRetry={refetch} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {eLoading || bLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <StatCard icon={Briefcase} label="Open Enquiries" value={enquiries.length} delta="In your categories" sparkline={[2, 4, 3, 5, 4, enquiries.length]} />
            <StatCard icon={BookOpen} iconColor="text-teal-600 dark:text-teal-400" iconBg="bg-teal-50 dark:bg-teal-950/50" label="Active Bookings" value={bookings.length} delta="Assigned to you" sparkline={[1, 2, 2, 3, 4, bookings.length]} />
            <StatCard icon={Percent} iconColor="text-indigo-600 dark:text-indigo-400" iconBg="bg-indigo-50 dark:bg-indigo-950/50" label="Quote Conversion" value={`${conversionPct}%`} delta="Enquiry to booking" />
            <StatCard icon={TrendingUp} iconColor="text-emerald-600 dark:text-emerald-400" iconBg="bg-emerald-50 dark:bg-emerald-950/50" label="Net Settled" value={formatCurrency(netEarned)} delta="After commission" sparkline={[18000, 24000, 31000, 28000, 42000, netEarned || 38000]} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[var(--text)]">Earnings Trend</h2>
            <span className="text-xs text-[var(--muted)]">Last 6 months</span>
          </div>
          <Suspense fallback={<Skeleton className="h-[220px] w-full" />}>
            <EarningsChart data={MONTHLY} />
          </Suspense>
        </Card>

        <Card className="p-5 space-y-4">
          <h2 className="font-semibold text-[var(--text)]">Profile Completeness</h2>
          <ProgressBar value={completeness} label="Business Profile" color="teal" />
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Complete your service areas, description, and compliance documents to build customer trust.
          </p>
          <Button variant="outline" size="sm" fullWidth onClick={() => navigate(ROUTES.PROVIDER_PROFILE_EDIT)}>
            Update Profile
          </Button>
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-[var(--text)]">Recent Bookings</h2>
          <button type="button" onClick={() => navigate(ROUTES.PROVIDER_BOOKINGS)} className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline">
            Manage all
          </button>
        </div>
        {bookings.length === 0 ? (
          <EmptyState title="No bookings yet" description="Submit quotations on open enquiries to win bookings." />
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {bookings.slice(0, 4).map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[var(--text)]">{b.subService}</p>
                  <p className="text-xs text-[var(--muted)]">{formatDate(b.scheduledDate)} &bull; {formatCurrency(b.amount)}</p>
                </div>
                <Badge label={BOOKING_STATUS_LABELS[b.status]} color={BOOKING_STATUS_COLORS[b.status]} />
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
