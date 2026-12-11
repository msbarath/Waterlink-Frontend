import { useAsync, useDocumentTitle } from '@/hooks'
import { adminService } from '@/services'
import DataTable from '@/components/ui/DataTable'
import Badge from '@/components/ui/Badge'
import PageHeader from '@/components/ui/PageHeader'
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS } from '@/constants'
import { formatCurrency, formatDate } from '@/utils'

export default function AdminBookings() {
  useDocumentTitle('All Bookings')
  const { data: bookings = [], loading, error, refetch } = useAsync(() => adminService.getAllBookings(), [])

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'subService', label: 'Service', sortable: true },
    { key: 'customerId', label: 'Customer' },
    { key: 'providerId', label: 'Provider' },
    { key: 'scheduledDate', label: 'Date', sortable: true, render: (v) => formatDate(v) },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (v) => <span className="tabular-nums font-medium">{formatCurrency(v)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <Badge label={BOOKING_STATUS_LABELS[v]} color={BOOKING_STATUS_COLORS[v]} />,
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader title="All Bookings" description="Platform-wide booking management." />
      <DataTable
        columns={columns}
        data={bookings || []}
        loading={loading}
        error={error}
        onRetry={refetch}
        searchKeys={['subService', 'id']}
        exportable
        exportFilename="waterlink-all-bookings.csv"
        emptyTitle="No bookings found"
      />
    </div>
  )
}
