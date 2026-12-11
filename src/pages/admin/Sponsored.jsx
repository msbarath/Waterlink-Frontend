import { useAsync, useDocumentTitle } from '@/hooks'
import { adminService } from '@/services'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import DataTable from '@/components/ui/DataTable'
import Badge from '@/components/ui/Badge'
import Switch from '@/components/ui/Switch'
import PageHeader from '@/components/ui/PageHeader'

export default function AdminSponsored() {
  useDocumentTitle('Sponsored Listings')
  const { user } = useAuth()
  const toast = useToast()
  const { data: providers = [], loading, error, refetch } = useAsync(() => adminService.getAllProviders(), [])

  const handleToggle = async (row, next) => {
    await adminService.toggleSponsored(row.id, next, user.name)
    toast(`${row.name} sponsored status ${next ? 'enabled' : 'disabled'}.`, 'success')
    refetch()
  }

  const columns = [
    { key: 'name', label: 'Provider', sortable: true },
    { key: 'city', label: 'City', sortable: true },
    { key: 'plan', label: 'Plan', render: (v) => <span className="capitalize">{v}</span> },
    {
      key: 'sponsored',
      label: 'Placement',
      render: (v) => <Badge label={v ? 'Sponsored' : 'Organic'} color={v ? 'blue' : 'gray'} />,
    },
    {
      key: 'id',
      label: 'Toggle Ad',
      render: (_, row) => (
        <Switch checked={Boolean(row.sponsored)} onChange={(val) => handleToggle(row, val)} />
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sponsored Listings Manager"
        description="Manage promoted provider placements across category directories and the homepage."
      />
      <DataTable
        columns={columns}
        data={providers || []}
        loading={loading}
        error={error}
        onRetry={refetch}
        searchKeys={['name', 'city']}
        emptyTitle="No providers found"
      />
    </div>
  )
}
