import { useAsync, useDocumentTitle } from '@/hooks'
import { customerService } from '@/services'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import DataTable from '@/components/ui/DataTable'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import PageHeader from '@/components/ui/PageHeader'

export default function AdminCustomers() {
  useDocumentTitle('Customers')
  const { user } = useAuth()
  const toast = useToast()
  const { data: customers = [], loading, error, refetch } = useAsync(() => customerService.getAll(), [])

  const toggleStatus = async (row) => {
    const next = row.status === 'active' ? 'suspended' : 'active'
    await customerService.updateStatus(row.id, next, user.name)
    toast(`Customer ${row.name} marked ${next}.`, 'info')
    refetch()
  }

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'city', label: 'City', sortable: true },
    { key: 'requests', label: 'Requests', sortable: true },
    { key: 'plan', label: 'Plan', render: (v) => <span className="capitalize">{String(v || 'basic').replace('-', ' ')}</span> },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <Badge label={v === 'active' ? 'Active' : 'Suspended'} color={v === 'active' ? 'green' : 'red'} />,
    },
    {
      key: 'id',
      label: 'Action',
      render: (_, row) => (
        <Button size="sm" variant="outline" onClick={() => toggleStatus(row)}>
          {row.status === 'active' ? 'Suspend' : 'Activate'}
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customers"
        description="Manage registered customers and account status."
      />
      <DataTable
        columns={columns}
        data={customers || []}
        loading={loading}
        error={error}
        onRetry={refetch}
        searchKeys={['name', 'email', 'city']}
        exportable
        exportFilename="waterlink-customers.csv"
        emptyTitle="No customers found"
      />
    </div>
  )
}
