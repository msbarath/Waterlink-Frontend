import { useState } from 'react'
import { MessageSquare } from 'lucide-react'
import { useAsync, useDocumentTitle } from '@/hooks'
import { disputeService } from '@/services'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import DataTable from '@/components/ui/DataTable'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Drawer from '@/components/ui/Drawer'
import Textarea from '@/components/ui/Textarea'
import Input from '@/components/ui/Input'
import PageHeader from '@/components/ui/PageHeader'
import { DISPUTE_STATUS_COLORS, DISPUTE_STATUSES } from '@/constants'
import { formatDate, formatDateTime } from '@/utils'

export default function AdminDisputes() {
  useDocumentTitle('Disputes')
  const { user } = useAuth()
  const toast = useToast()
  const { data: disputes = [], loading, error, refetch } = useAsync(() => disputeService.getAll(), [])

  const [active, setActive] = useState(null)
  const [reply, setReply] = useState('')
  const [resolutionNote, setResolutionNote] = useState('')
  const [saving, setSaving] = useState(false)

  const handleReply = async (e) => {
    e.preventDefault()
    if (!reply.trim() || !active) return
    const updated = await disputeService.addMessage(active.id, 'Admin', reply.trim())
    setActive(updated)
    setReply('')
    refetch()
  }

  const handleResolve = async () => {
    if (!active) return
    if (resolutionNote.trim().length < 5) {
      toast('Please enter a resolution note (min 5 characters).', 'warning')
      return
    }
    setSaving(true)
    try {
      const updated = await disputeService.resolve(active.id, resolutionNote.trim(), user.name)
      setActive(updated)
      setResolutionNote('')
      toast('Dispute resolved and logged.', 'success')
      refetch()
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'bookingId', label: 'Booking' },
    { key: 'reason', label: 'Reason', render: (v) => <span className="text-sm max-w-xs block truncate">{v}</span> },
    { key: 'createdAt', label: 'Date', sortable: true, render: (v) => formatDate(v) },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <Badge label={v.replace('_', ' ')} color={DISPUTE_STATUS_COLORS[v] || 'gray'} />,
    },
    {
      key: 'id',
      label: 'Action',
      render: (_, row) => (
        <Button size="sm" variant="outline" leftIcon={MessageSquare} onClick={() => setActive(row)}>
          Inspect
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Disputes"
        description="Review dispute threads and record binding resolutions."
      />
      <DataTable
        columns={columns}
        data={disputes || []}
        loading={loading}
        error={error}
        onRetry={refetch}
        searchKeys={['bookingId', 'reason']}
        emptyTitle="No disputes"
      />

      <Drawer open={Boolean(active)} onClose={() => setActive(null)} title={`Dispute #${active?.id}`}>
        {active && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--muted)]">Booking #{active.bookingId}</span>
              <Badge label={active.status.replace('_', ' ')} color={DISPUTE_STATUS_COLORS[active.status]} />
            </div>
            <p className="text-sm font-medium text-[var(--text)]">{active.reason}</p>

            {/* Thread */}
            <div className="space-y-2.5 max-h-64 overflow-y-auto p-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)]">
              {(active.messages || []).map((m) => (
                <div key={m.id} className="p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs space-y-1">
                  <div className="flex justify-between">
                    <strong className="text-[var(--text)]">{m.sender}</strong>
                    <span className="text-[var(--muted)]">{formatDateTime(m.timestamp)}</span>
                  </div>
                  <p className="text-[var(--muted)]">{m.text}</p>
                </div>
              ))}
            </div>

            {active.status !== DISPUTE_STATUSES.RESOLVED && (
              <>
                <form onSubmit={handleReply} className="flex gap-2">
                  <Input
                    placeholder="Add message to thread..."
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                  />
                  <Button type="submit" size="sm" variant="outline">
                    Send
                  </Button>
                </form>

                <div className="pt-3 border-t border-[var(--border)] space-y-3">
                  <Textarea
                    label="Resolution Note"
                    rows={3}
                    placeholder="Document final decision or credit issued..."
                    value={resolutionNote}
                    onChange={(e) => setResolutionNote(e.target.value)}
                  />
                  <Button variant="teal" fullWidth loading={saving} onClick={handleResolve}>
                    Mark Resolved
                  </Button>
                </div>
              </>
            )}

            {active.resolutionNote && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200">
                <strong>Resolution:</strong> {active.resolutionNote}
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  )
}
