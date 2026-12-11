import { useAsync, useDocumentTitle } from '@/hooks'
import { adminService } from '@/services'
import DataTable from '@/components/ui/DataTable'
import PageHeader from '@/components/ui/PageHeader'
import { formatDateTime } from '@/utils'

export default function AdminAuditLogs() {
  useDocumentTitle('Audit Logs')
  const { data: logs = [], loading, error, refetch } = useAsync(() => adminService.getAuditLogs(), [])

  const columns = [
    { key: 'timestamp', label: 'Time', sortable: true, render: (v) => <span className="text-xs tabular-nums">{formatDateTime(v)}</span> },
    { key: 'actor', label: 'Actor', sortable: true },
    { key: 'action', label: 'Action', sortable: true },
    { key: 'target', label: 'Target' },
    { key: 'note', label: 'Note', render: (v) => <span className="text-xs text-[var(--muted)]">{v || '—'}</span> },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Audit Logs"
        description="Chronological log of all administrative verification, dispute, and commission actions."
      />
      <DataTable
        columns={columns}
        data={logs || []}
        loading={loading}
        error={error}
        onRetry={refetch}
        searchKeys={['actor', 'action', 'target', 'note']}
        exportable
        exportFilename="waterlink-audit-logs.csv"
        emptyTitle="No audit logs yet"
      />
    </div>
  )
}
