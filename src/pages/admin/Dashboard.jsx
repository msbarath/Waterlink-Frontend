import { lazy, Suspense } from 'react'
import { Users, ShieldCheck, BookOpen, TrendingUp, RotateCcw } from 'lucide-react'
import { useAsync, useDocumentTitle } from '@/hooks'
import { adminService } from '@/services'
import { db } from '@/services/db'
import { useToast } from '@/context/ToastContext'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import StatCard from '@/components/ui/StatCard'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatCurrency } from '@/utils'

const AdminCharts = lazy(() =>
  import('recharts').then((m) => ({
    default: function AdminChartsInner({ data }) {
      const { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } = m
      return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-5">
            <h2 className="font-semibold text-[var(--text)] mb-4">Monthly Revenue</h2>
            <ResponsiveContainer width="100%" height={210}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--muted)' }} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--muted)' }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Line type="monotone" dataKey="revenue" stroke="#1d4ed8" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold text-[var(--text)] mb-4">Monthly Bookings</h2>
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--muted)' }} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--muted)' }} />
                <Tooltip />
                <Bar dataKey="bookings" fill="#0d9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )
    },
  }))
)

export default function AdminDashboard() {
  useDocumentTitle('Admin Dashboard')
  const toast = useToast()
  const { data: stats, loading, error, refetch } = useAsync(() => adminService.getStats(), [])

  const handleResetDemo = () => {
    db.resetDemoData()
    toast('Demo data reset to initial seed state.', 'info')
    refetch()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        description="Platform overview, verification metrics, and revenue trends."
        actions={
          <Button variant="outline" size="sm" leftIcon={RotateCcw} onClick={handleResetDemo}>
            Reset Demo Data
          </Button>
        }
      />

      {error && <EmptyState variant="error" title="Could not load stats" description={error} onRetry={refetch} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          stats && (
            <>
              <StatCard icon={Users} label="Total Customers" value={stats.totalCustomers} delta="+4 this week" />
              <StatCard
                icon={ShieldCheck}
                iconColor="text-teal-600 dark:text-teal-400"
                iconBg="bg-teal-50 dark:bg-teal-950/50"
                label="Verified Providers"
                value={`${stats.verifiedProviders} / ${stats.totalProviders}`}
              />
              <StatCard
                icon={BookOpen}
                iconColor="text-indigo-600 dark:text-indigo-400"
                iconBg="bg-indigo-50 dark:bg-indigo-950/50"
                label="Total Bookings"
                value={stats.totalBookings}
              />
              <StatCard
                icon={TrendingUp}
                iconColor="text-emerald-600 dark:text-emerald-400"
                iconBg="bg-emerald-50 dark:bg-emerald-950/50"
                label="Total Revenue"
                value={formatCurrency(stats.totalRevenue)}
              />
            </>
          )
        )}
      </div>

      {!loading && stats && (
        <Suspense fallback={<Skeleton className="h-60 w-full" />}>
          <AdminCharts data={stats.monthlyData} />
        </Suspense>
      )}
    </div>
  )
}
