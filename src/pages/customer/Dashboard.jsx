import { lazy, Suspense } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, BookOpen, CreditCard, Plus, RotateCcw, Calendar, Bell } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { requestService, bookingService, paymentService, notificationService } from '@/services'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import StatCard from '@/components/ui/StatCard'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS, BOOKING_STATUSES, ROUTES } from '@/constants'
import { formatCurrency, formatDate, formatRelativeTime } from '@/utils'

const SpendChart = lazy(() =>
  import('recharts').then((m) => ({
    default: function SpendChartInner({ data }) {
      const { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } = m
      return (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--muted)' }} />
            <YAxis tick={{ fontSize: 12, fill: 'var(--muted)' }} />
            <Tooltip />
            <Area type="monotone" dataKey="spend" stroke="#1d4ed8" fill="#3b82f6" fillOpacity={0.18} />
          </AreaChart>
        </ResponsiveContainer>
      )
    },
  }))
)

const MONTHLY_SPEND = [
  { month: 'Jan', spend: 2400 },
  { month: 'Feb', spend: 3800 },
  { month: 'Mar', spend: 1600 },
  { month: 'Apr', spend: 5200 },
  { month: 'May', spend: 9400 },
  { month: 'Jun', spend: 4100 },
]

export default function CustomerDashboard() {
  useDocumentTitle('Customer Dashboard')
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data: requests = [], loading: rLoading, error: rError, refetch: refetchReq } = useAsync(
    () => requestService.getAll(user.id),
    [user.id]
  )
  const { data: bookings = [], loading: bLoading } = useAsync(
    () => bookingService.getAll(user.id),
    [user.id]
  )
  const { data: payments = [] } = useAsync(() => paymentService.getByCustomer(user.id), [user.id])
  const { data: notifications = [] } = useAsync(() => notificationService.getByUser(user.id), [user.id])

  const totalSpend = (payments || []).filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0)
  const activeBookings = (bookings || []).filter(
    (b) => b.status !== BOOKING_STATUSES.CLOSED && b.status !== BOOKING_STATUSES.CANCELLED
  )
  const latestActive = activeBookings[0]
  const lastBooking = bookings?.[0]

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user.name}`}
        description="Track active water services, repeat bookings, and monthly spend."
        actions={
          <Button leftIcon={Plus} onClick={() => navigate(ROUTES.CUSTOMER_NEW_REQUEST)}>
            New Request
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {rLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <StatCard
              icon={FileText}
              label="Total Requests"
              value={requests.length}
              delta="+2 this month"
              sparkline={[3, 4, 5, 6, 7, requests.length]}
            />
            <StatCard
              icon={BookOpen}
              iconColor="text-teal-600 dark:text-teal-400"
              iconBg="bg-teal-50 dark:bg-teal-950/50"
              label="Active Bookings"
              value={activeBookings.length}
              delta="Live tracking"
              sparkline={[2, 3, 2, 4, 3, activeBookings.length]}
            />
            <StatCard
              icon={CreditCard}
              iconColor="text-indigo-600 dark:text-indigo-400"
              iconBg="bg-indigo-50 dark:bg-indigo-950/50"
              label="Total Spend"
              value={formatCurrency(totalSpend)}
              delta="+12% vs last mo"
              sparkline={[2400, 3800, 1600, 5200, 9400, totalSpend || 4100]}
            />
          </>
        )}
      </div>

      {rError && (
        <EmptyState variant="error" title="Could not load dashboard" description={rError} onRetry={refetchReq} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[var(--text)]">Monthly Water Service Spend</h2>
            <span className="text-xs text-[var(--muted)]">Last 6 months</span>
          </div>
          <Suspense fallback={<Skeleton className="h-[220px] w-full" />}>
            <SpendChart data={MONTHLY_SPEND} />
          </Suspense>
        </Card>

        <div className="space-y-4">
          {latestActive && (
            <Card className="p-5 space-y-3 border-primary-200 dark:border-primary-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                  Active Tracker
                </span>
                <Badge
                  label={BOOKING_STATUS_LABELS[latestActive.status]}
                  color={BOOKING_STATUS_COLORS[latestActive.status]}
                />
              </div>
              <div>
                <p className="font-semibold text-[var(--text)]">{latestActive.subService}</p>
                <p className="text-xs text-[var(--muted)]">Scheduled: {formatDate(latestActive.scheduledDate)}</p>
              </div>
              <Button size="sm" variant="outline" fullWidth onClick={() => navigate(`/bookings/${latestActive.id}`)}>
                Track Progress
              </Button>
            </Card>
          )}

          <Card className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              <RotateCcw size={16} className="text-teal-600 dark:text-teal-400" aria-hidden="true" />
              <h2 className="font-semibold text-sm text-[var(--text)]">Quick Repeat Booking</h2>
            </div>
            <p className="text-xs text-[var(--muted)]">
              {lastBooking
                ? `Re-order ${lastBooking.subService} in one click.`
                : 'Start a new water tanker or maintenance request.'}
            </p>
            <Button
              size="sm"
              variant="teal"
              fullWidth
              onClick={() =>
                navigate(ROUTES.CUSTOMER_NEW_REQUEST, {
                  state: lastBooking ? { categoryId: lastBooking.categoryId } : undefined,
                })
              }
            >
              Repeat Service
            </Button>
          </Card>

          <Card className="p-5 space-y-2">
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-primary-600 dark:text-primary-400" aria-hidden="true" />
              <h2 className="font-semibold text-sm text-[var(--text)]">Recurring Schedule</h2>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Next scheduled tanker: <strong className="text-[var(--text)]">Every Monday, 7:00 AM</strong>
            </p>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[var(--text)]">Recent Requests</h2>
            <button type="button" onClick={() => navigate(ROUTES.CUSTOMER_REQUESTS)} className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline">
              View all
            </button>
          </div>
          {rLoading ? (
            <Skeleton className="h-32" />
          ) : (
            <div className="space-y-2.5">
              {requests.slice(0, 4).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => navigate(`/requests/${r.id}`)}
                  className="w-full flex items-center justify-between py-2 px-2 -mx-2 rounded-lg hover:bg-[var(--surface-muted)] text-left transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text)] truncate">{r.subService}</p>
                    <p className="text-xs text-[var(--muted)]">{formatDate(r.createdAt)}</p>
                  </div>
                  <Badge label={BOOKING_STATUS_LABELS[r.status]} color={BOOKING_STATUS_COLORS[r.status]} />
                </button>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[var(--text)]">Recent Bookings</h2>
            <button type="button" onClick={() => navigate(ROUTES.CUSTOMER_BOOKINGS)} className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline">
              View all
            </button>
          </div>
          {bLoading ? (
            <Skeleton className="h-32" />
          ) : (
            <div className="space-y-2.5">
              {bookings.slice(0, 4).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => navigate(`/bookings/${b.id}`)}
                  className="w-full flex items-center justify-between py-2 px-2 -mx-2 rounded-lg hover:bg-[var(--surface-muted)] text-left transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text)] truncate">{b.subService}</p>
                    <p className="text-xs text-[var(--muted)] tabular-nums">{formatCurrency(b.amount)}</p>
                  </div>
                  <Badge label={BOOKING_STATUS_LABELS[b.status]} color={BOOKING_STATUS_COLORS[b.status]} />
                </button>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[var(--text)] inline-flex items-center gap-1.5">
              <Bell size={15} className="text-primary-600 dark:text-primary-400" aria-hidden="true" />
              Notifications
            </h2>
            <button type="button" onClick={() => navigate(ROUTES.NOTIFICATIONS)} className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline">
              View all
            </button>
          </div>
          <div className="space-y-3">
            {(notifications || []).slice(0, 3).map((n) => (
              <div key={n.id} className="text-xs space-y-0.5 pb-2.5 border-b border-[var(--border)] last:border-0 last:pb-0">
                <p className="font-semibold text-[var(--text)]">{n.title}</p>
                <p className="text-[var(--muted)] line-clamp-2">{n.message}</p>
                <p className="text-[10px] text-[var(--muted)]">{formatRelativeTime(n.createdAt)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
