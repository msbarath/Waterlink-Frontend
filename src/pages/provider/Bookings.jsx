import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { bookingService } from '@/services'
import DataTable from '@/components/ui/DataTable'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Drawer from '@/components/ui/Drawer'
import Input from '@/components/ui/Input'
import DatePicker from '@/components/ui/DatePicker'
import FileUpload from '@/components/ui/FileUpload'
import StatusTimeline from '@/components/ui/StatusTimeline'
import PageHeader from '@/components/ui/PageHeader'
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS, BOOKING_STATUSES } from '@/constants'
import { formatCurrency, formatDate } from '@/utils'

export default function ProviderBookings() {
  useDocumentTitle('Provider Bookings')
  const { user } = useAuth()
  const toast = useToast()
  const pid = user.providerId || user.id

  const { data: bookings = [], loading, error, refetch } = useAsync(() => bookingService.getByProvider(pid), [pid])
  const [activeBooking, setActiveBooking] = useState(null)
  const [staffName, setStaffName] = useState('')
  const [schedDate, setSchedDate] = useState('')
  const [evidenceFiles, setEvidenceFiles] = useState([])
  const [updating, setUpdating] = useState(false)

  const handleUpdate = async (nextStatus, payload = {}) => {
    if (!activeBooking) return
    setUpdating(true)
    try {
      const updated = await bookingService.updateStatus(activeBooking.id, nextStatus, {
        actor: user.name,
        ...payload,
      })
      setActiveBooking(updated)
      toast(`Booking updated to ${BOOKING_STATUS_LABELS[nextStatus]}.`, 'success')
      refetch()
    } catch (err) {
      toast(err?.message || 'Failed to update booking.', 'error')
    } finally {
      setUpdating(false)
    }
  }

  const columns = [
    { key: 'id', label: 'Booking ID', sortable: true },
    { key: 'subService', label: 'Service', sortable: true },
    { key: 'scheduledDate', label: 'Scheduled', sortable: true, render: (v) => formatDate(v) },
    { key: 'amount', label: 'Amount', sortable: true, render: (v) => <span className="tabular-nums font-medium">{formatCurrency(v)}</span> },
    { key: 'status', label: 'Status', render: (v) => <Badge label={BOOKING_STATUS_LABELS[v]} color={BOOKING_STATUS_COLORS[v]} /> },
    {
      key: 'id',
      label: 'Action',
      render: (_, row) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setActiveBooking(row)
            setStaffName(row.assignedStaff || '')
            setSchedDate(row.scheduledDate || '')
            setEvidenceFiles([])
          }}
        >
          Manage
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Bookings"
        description="Assign staff, schedule visits, start work, and upload completion evidence."
      />

      <DataTable
        columns={columns}
        data={bookings || []}
        loading={loading}
        error={error}
        onRetry={refetch}
        searchKeys={['subService', 'id']}
        exportable
        exportFilename="provider-bookings.csv"
        emptyTitle="No bookings yet"
        emptyDescription="Bookings appear here once customers confirm your quotations."
      />

      <Drawer
        open={Boolean(activeBooking)}
        onClose={() => setActiveBooking(null)}
        title={`Manage Booking #${activeBooking?.id}`}
      >
        {activeBooking && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-[var(--text)]">{activeBooking.subService}</p>
                <p className="text-xs text-[var(--muted)]">{formatCurrency(activeBooking.amount)}</p>
              </div>
              <Badge label={BOOKING_STATUS_LABELS[activeBooking.status]} color={BOOKING_STATUS_COLORS[activeBooking.status]} />
            </div>

            {/* Workflow Actions */}
            {activeBooking.status !== BOOKING_STATUSES.CLOSED &&
              activeBooking.status !== BOOKING_STATUSES.CANCELLED && (
                <div className="space-y-4 p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Update Progress
                  </h3>

                  {activeBooking.status === BOOKING_STATUSES.BOOKING_CONFIRMED && (
                    <div className="space-y-2">
                      <Input
                        label="Assign Staff / Technician"
                        placeholder="e.g. Ramesh Kumar"
                        value={staffName}
                        onChange={(e) => setStaffName(e.target.value)}
                      />
                      <Button
                        size="sm"
                        loading={updating}
                        disabled={!staffName.trim()}
                        onClick={() =>
                          handleUpdate(BOOKING_STATUSES.PROVIDER_ASSIGNED, { staffName: staffName.trim() })
                        }
                      >
                        Assign Staff
                      </Button>
                    </div>
                  )}

                  {activeBooking.status === BOOKING_STATUSES.PROVIDER_ASSIGNED && (
                    <div className="space-y-2">
                      <DatePicker
                        label="Confirm Visit Date"
                        value={schedDate}
                        onChange={(e) => setSchedDate(e.target.value)}
                      />
                      <Button
                        size="sm"
                        loading={updating}
                        disabled={!schedDate}
                        onClick={() =>
                          handleUpdate(BOOKING_STATUSES.SERVICE_SCHEDULED, {
                            scheduledDate: schedDate,
                            note: `Scheduled for ${formatDate(schedDate)}`,
                          })
                        }
                      >
                        Schedule Service
                      </Button>
                    </div>
                  )}

                  {activeBooking.status === BOOKING_STATUSES.SERVICE_SCHEDULED && (
                    <Button
                      size="sm"
                      loading={updating}
                      onClick={() =>
                        handleUpdate(BOOKING_STATUSES.WORK_STARTED, { note: 'Technician arrived and started work' })
                      }
                    >
                      Start Work
                    </Button>
                  )}

                  {activeBooking.status === BOOKING_STATUSES.WORK_STARTED && (
                    <div className="space-y-3">
                      <FileUpload
                        label="Completion Evidence (Photos / Report)"
                        files={evidenceFiles}
                        onChange={setEvidenceFiles}
                      />
                      <Button
                        size="sm"
                        variant="teal"
                        loading={updating}
                        onClick={() =>
                          handleUpdate(BOOKING_STATUSES.SERVICE_COMPLETED, {
                            note: 'Work completed. Awaiting customer confirmation.',
                            evidence: evidenceFiles.map((f) => f.name).join(', ') || 'Completion verified',
                          })
                        }
                      >
                        Mark Completed
                      </Button>
                    </div>
                  )}
                </div>
              )}

            <div>
              <h3 className="text-sm font-semibold text-[var(--text)] mb-3">Timeline</h3>
              <StatusTimeline currentStatus={activeBooking.status} events={activeBooking.events || []} />
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}
