import { useState } from 'react'
import { FileCheck, CheckCircle, AlertCircle, XCircle } from 'lucide-react'
import { useAsync, useDocumentTitle } from '@/hooks'
import { adminService } from '@/services'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import DataTable from '@/components/ui/DataTable'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Drawer from '@/components/ui/Drawer'
import Modal from '@/components/ui/Modal'
import Textarea from '@/components/ui/Textarea'
import PageHeader from '@/components/ui/PageHeader'
import { VERIFICATION_STATUS_COLORS, VERIFICATION_STATUS_LABELS, VERIFICATION_STATUSES } from '@/constants'

const docIcon = (status) =>
  status === 'verified' ? (
    <CheckCircle size={14} className="text-emerald-500" aria-hidden="true" />
  ) : status === 'pending' ? (
    <AlertCircle size={14} className="text-amber-500" aria-hidden="true" />
  ) : (
    <XCircle size={14} className="text-red-500" aria-hidden="true" />
  )

export default function AdminProviders() {
  useDocumentTitle('Provider Management')
  const { user } = useAuth()
  const toast = useToast()
  const { data: providers = [], loading, error, refetch } = useAsync(() => adminService.getAllProviders(), [])

  const [inspectProv, setInspectProv] = useState(null)
  const [reasonModal, setReasonModal] = useState(null) // { id, name, status }
  const [reason, setReason] = useState('')
  const [processing, setProcessing] = useState(false)

  const handleApprove = async (id) => {
    setProcessing(true)
    try {
      await adminService.updateProviderStatus(id, VERIFICATION_STATUSES.VERIFIED, 'All documents verified', user.name)
      toast('Provider approved and verified.', 'success')
      setInspectProv(null)
      refetch()
    } finally {
      setProcessing(false)
    }
  }

  const handleReasonSubmit = async (e) => {
    e.preventDefault()
    if (reason.trim().length < 5) {
      toast('Please enter a mandatory reason (min 5 characters).', 'warning')
      return
    }
    setProcessing(true)
    try {
      await adminService.updateProviderStatus(reasonModal.id, reasonModal.status, reason.trim(), user.name)
      toast(`Provider marked ${reasonModal.status}.`, 'info')
      setReasonModal(null)
      setReason('')
      setInspectProv(null)
      refetch()
    } finally {
      setProcessing(false)
    }
  }

  const columns = [
    { key: 'name', label: 'Provider', sortable: true },
    { key: 'city', label: 'City', sortable: true },
    { key: 'plan', label: 'Plan', render: (v) => <span className="capitalize">{v}</span> },
    { key: 'rating', label: 'Rating', sortable: true },
    {
      key: 'verificationStatus',
      label: 'Status',
      render: (v) => <Badge label={VERIFICATION_STATUS_LABELS[v]} color={VERIFICATION_STATUS_COLORS[v]} />,
    },
    {
      key: 'id',
      label: 'Actions',
      render: (id, row) => (
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="outline" leftIcon={FileCheck} onClick={() => setInspectProv(row)}>
            Docs
          </Button>
          {row.verificationStatus !== VERIFICATION_STATUSES.VERIFIED && (
            <Button size="sm" variant="teal" loading={processing} onClick={() => handleApprove(id)}>
              Approve
            </Button>
          )}
          {row.verificationStatus !== VERIFICATION_STATUSES.REJECTED && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => setReasonModal({ id, name: row.name, status: VERIFICATION_STATUSES.REJECTED })}
            >
              Reject
            </Button>
          )}
          {row.verificationStatus !== VERIFICATION_STATUSES.SUSPENDED && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setReasonModal({ id, name: row.name, status: VERIFICATION_STATUSES.SUSPENDED })}
            >
              Suspend
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Provider Management"
        description="Inspect compliance documents and manage provider verification status."
      />

      <DataTable
        columns={columns}
        data={providers || []}
        loading={loading}
        error={error}
        onRetry={refetch}
        searchKeys={['name', 'city']}
        exportable
        exportFilename="waterlink-providers.csv"
        emptyTitle="No providers found"
      />

      {/* Document Viewer Drawer */}
      <Drawer
        open={Boolean(inspectProv)}
        onClose={() => setInspectProv(null)}
        title={`Documents: ${inspectProv?.name}`}
      >
        {inspectProv && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--muted)]">{inspectProv.city}, {inspectProv.state}</span>
              <Badge
                label={VERIFICATION_STATUS_LABELS[inspectProv.verificationStatus]}
                color={VERIFICATION_STATUS_COLORS[inspectProv.verificationStatus]}
              />
            </div>

            {inspectProv.statusReason && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
                <strong>Last Action Note:</strong> {inspectProv.statusReason}
              </div>
            )}

            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)]">
              {(inspectProv.documents || []).map((doc) => (
                <div key={doc.name} className="p-3.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-[var(--text)]">{doc.name}</span>
                  <span className="inline-flex items-center gap-1.5 capitalize text-xs text-[var(--muted)]">
                    {docIcon(doc.status)} {doc.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              {inspectProv.verificationStatus !== VERIFICATION_STATUSES.VERIFIED && (
                <Button variant="teal" fullWidth loading={processing} onClick={() => handleApprove(inspectProv.id)}>
                  Approve Verification
                </Button>
              )}
              <Button
                variant="danger"
                fullWidth
                onClick={() =>
                  setReasonModal({
                    id: inspectProv.id,
                    name: inspectProv.name,
                    status: VERIFICATION_STATUSES.REJECTED,
                  })
                }
              >
                Reject
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* Mandatory Reason Modal */}
      <Modal
        open={Boolean(reasonModal)}
        onClose={() => {
          setReasonModal(null)
          setReason('')
        }}
        title={`${reasonModal?.status === VERIFICATION_STATUSES.REJECTED ? 'Reject' : 'Suspend'}: ${reasonModal?.name}`}
        size="sm"
      >
        <form onSubmit={handleReasonSubmit} className="space-y-4">
          <Textarea
            label="Mandatory Reason"
            rows={3}
            placeholder="Explain why this provider is being rejected or suspended..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReasonModal(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={processing}>
              Confirm {reasonModal?.status}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
