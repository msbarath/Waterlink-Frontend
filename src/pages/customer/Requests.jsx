import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, XCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { requestService } from '@/services'
import DataTable from '@/components/ui/DataTable'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import PageHeader from '@/components/ui/PageHeader'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS, BOOKING_STATUSES, ROUTES } from '@/constants'
import { formatDate } from '@/utils'

export default function Requests() {
  useDocumentTitle('My Requests')
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [cancelId, setCancelId] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const { data: requests = [], loading, error, refetch } = useAsync(
    () => requestService.getAll(user.id),
    [user.id]
  )

  const handleCancel = async () => {
    setCancelling(true)
    try {
      await requestService.cancel(cancelId)
      toast('Request cancelled.', 'info')
      setCancelId(null)
      refetch()
    } catch (err) {
      toast(err?.message || 'Failed to cancel request.', 'error')
    } finally {
      setCancelling(false)
    }
  }

  const columns = [
    { key: 'subService', label: 'Service', sortable: true },
    {
      key: 'categoryId',
      label: 'Category',
      sortable: true,
      render: (v) => String(v || '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    },
    { key: 'createdAt', label: 'Submitted', sortable: true, render: (v) => formatDate(v) },
    {
      key: 'expiresAt',
      label: 'Expiry',
      render: (v) => <span className="text-xs text-[var(--muted)]">{v ? formatDate(v) : '7 days'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <Badge label={BOOKING_STATUS_LABELS[v] || v} color={BOOKING_STATUS_COLORS[v] || 'gray'} />,
    },
    {
      key: 'quotationCount',
      label: 'Quotes',
      render: (v, row) => (
        <Badge label={`${v ?? row.quotations?.length ?? 0} quotes`} color="blue" dot={false} />
      ),
    },
    {
      key: 'id',
      label: 'Actions',
      render: (id, row) => (
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={() => navigate(`/requests/${id}`)}>
            View
          </Button>
          {(row.status === BOOKING_STATUSES.REQUEST_RECEIVED ||
            row.status === BOOKING_STATUSES.QUOTATION_SUBMITTED) && (
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Cancel ${row.subService}`}
              onClick={() => setCancelId(id)}
            >
              <XCircle size={15} className="text-red-500" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Requests"
        description="Track service requests, compare quotations, and manage open drafts."
        actions={
          <Button leftIcon={Plus} onClick={() => navigate(ROUTES.CUSTOMER_NEW_REQUEST)}>
            New Request
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={requests || []}
        loading={loading}
        error={error}
        onRetry={refetch}
        searchKeys={['subService', 'categoryId']}
        exportable
        exportFilename="waterlink-requests.csv"
        emptyTitle="No requests yet"
        emptyDescription="Submit your first service request to get quotations."
      />

      <ConfirmDialog
        open={Boolean(cancelId)}
        onClose={() => setCancelId(null)}
        onConfirm={handleCancel}
        loading={cancelling}
        danger
        title="Cancel Service Request?"
        description="Providers will no longer be able to submit quotations for this request."
        confirmLabel="Cancel Request"
      />
    </div>
  )
}
