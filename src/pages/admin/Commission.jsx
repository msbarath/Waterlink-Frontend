import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { commissionService } from '@/services'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import StatCard from '@/components/ui/StatCard'
import PageHeader from '@/components/ui/PageHeader'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { formatCurrency } from '@/utils'
import { Percent, IndianRupee } from 'lucide-react'

export default function AdminCommission() {
  useDocumentTitle('Commission Settings')
  const { user } = useAuth()
  const toast = useToast()
  const { data: savedRates = [], loading } = useAsync(() => commissionService.getRates(), [])
  const [rates, setRates] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (savedRates?.length) setRates(savedRates)
  }, [savedRates])

  const avgRate = rates.length
    ? (rates.reduce((s, r) => s + Number(r.rate || 0), 0) / rates.length).toFixed(1)
    : '0.0'

  const handleSave = async () => {
    setSaving(true)
    try {
      await commissionService.saveRates(rates, user.name)
      toast('Commission rates saved and persisted.', 'success')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Commission Settings"
        description="Configure platform commission percentages per service category."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard icon={IndianRupee} label="Estimated Monthly Commission" value={formatCurrency(48200)} delta="Last 30 days" />
        <StatCard icon={Percent} label="Average Commission Rate" value={`${avgRate}%`} delta="Across 10 categories" />
      </div>

      <Card className="p-6 space-y-4">
        <h2 className="font-semibold text-[var(--text)]">Category Commission Rates</h2>
        {loading ? (
          <SkeletonTable rows={5} />
        ) : (
          <>
            <div className="divide-y divide-[var(--border)]">
              {rates.map((cat) => (
                <div key={cat.id} className="py-3 flex items-center justify-between gap-4">
                  <span className="text-sm font-medium text-[var(--text)] flex-1">{cat.name}</span>
                  <div className="flex items-center gap-2 w-28">
                    <Input
                      type="number"
                      min="0"
                      max="30"
                      aria-label={`${cat.name} commission percentage`}
                      value={cat.rate}
                      onChange={(e) =>
                        setRates((r) =>
                          r.map((c) => (c.id === cat.id ? { ...c, rate: Math.max(0, Math.min(30, Number(e.target.value))) } : c))
                        )
                      }
                      className="text-center tabular-nums"
                    />
                    <span className="text-sm text-[var(--muted)]">%</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Button loading={saving} onClick={handleSave}>
                Save Rates
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
