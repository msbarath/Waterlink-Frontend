import { lazy, Suspense } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { paymentService } from '@/services'
import Card from '@/components/ui/Card'
import DataTable from '@/components/ui/DataTable'
import Badge from '@/components/ui/Badge'
import StatCard from '@/components/ui/StatCard'
import PageHeader from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatCurrency, formatDate } from '@/utils'
import { IndianRupee, Clock, Percent } from 'lucide-react'

const EarningsBarChart = lazy(() =>
  import('recharts').then((m) => ({
    default: function EarningsBarInner({ data }) {
      const { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } = m
      return (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--muted)' }} />
            <YAxis tick={{ fontSize: 12, fill: 'var(--muted)' }} tickFormatter={(v) => `${v / 1000}k`} />
            <Tooltip formatter={(v) => formatCurrency(v)} />
            <Bar dataKey="earnings" fill="#0d9488" radius={[4, 4, 0, 0]} />
          </BarChart>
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

export default function ProviderEarnings() {
  useDocumentTitle('Earnings & Settlements')
  const { user } = useAuth()
  const pid = user.providerId || user.id
  const { data: payments = [], loading, error, refetch } = useAsync(() => paymentService.getByProvider(pid), [pid])

  const grossPaid = (payments || []).filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0)
  const totalCommission = (payments || []).filter((p) => p.status === 'paid').reduce((s, p) => s + (p.commissionAmount || 0), 0)
  const netPaid = grossPaid - totalCommission
  const totalPending = (payments || []).filter((p) => p.status === 'pending').reduce((s, p) => s + (p.netSettlement || p.amount), 0)

  const columns = [
    { key: 'bookingId', label: 'Booking', sortable: true },
    { key: 'date', label: 'Date', sortable: true, render: (v) => formatDate(v) },
    { key: 'amount', label: 'Gross', sortable: true, render: (v) => <span className="tabular-nums">{formatCurrency(v)}</span> },
    { key: 'commissionAmount', label: 'Commission', render: (v, row) => <span className="tabular-nums text-[var(--muted)]">-{formatCurrency(v || 0)} ({row.commissionPct || 8}%)</span> },
    { key: 'netSettlement', label: 'Net Settlement', sortable: true, render: (v, row) => <span className="tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(v ?? row.amount)}</span> },
    { key: 'status', label: 'Status', render: (v) => <Badge label={v === 'paid' ? 'Settled' : 'Pending'} color={v === 'paid' ? 'green' : 'amber'} /> },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Earnings & Settlements"
        description="View gross booking amounts, platform commission deductions, and net payouts."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={IndianRupee} label="Net Settled" value={formatCurrency(netPaid)} iconColor="text-emerald-600 dark:text-emerald-400" iconBg="bg-emerald-50 dark:bg-emerald-950/50" />
        <StatCard icon={Percent} label="Platform Commission" value={formatCurrency(totalCommission)} />
        <StatCard icon={Clock} label="Pending Settlement" value={formatCurrency(totalPending)} iconColor="text-amber-600 dark:text-amber-400" iconBg="bg-amber-50 dark:bg-amber-950/50" />
      </div>

      <Card className="p-5 space-y-4">
        <h2 className="font-semibold text-[var(--text)]">Monthly Revenue</h2>
        <Suspense fallback={<Skeleton className="h-[200px] w-full" />}>
          <EarningsBarChart data={MONTHLY} />
        </Suspense>
      </Card>

      <DataTable
        columns={columns}
        data={payments || []}
        loading={loading}
        error={error}
        onRetry={refetch}
        searchKeys={['bookingId']}
        exportable
        exportFilename="provider-settlements.csv"
        emptyTitle="No settlement records"
      />
    </div>
  )
}
