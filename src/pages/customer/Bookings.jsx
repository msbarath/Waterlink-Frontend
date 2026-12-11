import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { bookingService } from '@/services'
import DataTable from '@/components/ui/DataTable'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import PageHeader from '@/components/ui/PageHeader'
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS } from '@/constants'
import { formatCurrency, formatDate } from '@/utils'

export default function Bookings() {
  useDocumentTitle('My Bookings')
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data: bookings = [], loading, error, refetch } = useAsync(
    () => bookingService.getAll(user.id),
    [user.id]
  )

  const columns = [
    { key: 'subService', label: 'Service', sortable: true },
    { key: 'scheduledDate', label: 'Scheduled', sortable: true, render: (v) => formatDate(v) },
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
    {
      key: 'id',
      label: 'Action',
      render: (_, row) => (
        <Button size="sm" variant="outline" onClick={() => navigate(`/bookings/${row.id}`)}>
          Track
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader title="My Bookings" description="Track the status of all your confirmed bookings." />
      <DataTable
        columns={columns}
        data={bookings || []}
        loading={loading}
        error={error}
        onRetry={refetch}
        searchKeys={['subService']}
        exportable
        exportFilename="waterlink-bookings.csv"
        emptyTitle="No bookings yet"
        emptyDescription="Confirm a quotation from your requests to create a booking."
      />
    </div>
  )
}
