import { Check, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAsync, useDocumentTitle } from '@/hooks'
import { providerService } from '@/services/categoryService'
import { useToast } from '@/context/ToastContext'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import PageHeader from '@/components/ui/PageHeader'
import { formatCurrency } from '@/utils'

const PLANS = [
  { id: 'free', name: 'Free', price: 0, features: ['Up to 5 enquiries/month', 'Basic profile listing', 'Standard support'] },
  { id: 'premium', name: 'Premium', price: 499, features: ['Unlimited enquiries', 'Priority listing', 'Analytics', 'Email support'] },
  { id: 'business', name: 'Business', price: 1499, features: ['Everything in Premium', 'Sponsored listing', 'Dedicated manager', 'Priority support'], highlight: true },
  { id: 'enterprise', name: 'Enterprise', price: null, features: ['Custom volume', 'White-label', 'SLA guarantee', 'On-site support'] },
]

export default function ProviderSubscription() {
  useDocumentTitle('Subscription')
  const { user } = useAuth()
  const toast = useToast()
  const pid = user.providerId || user.id

  const { data: provider, refetch } = useAsync(() => providerService.getById(pid), [pid])
  const currentPlan = provider?.plan || 'free'

  const handleSelectPlan = async (plan) => {
    if (plan.price === null) {
      toast('Contact sales@waterlink.in for Enterprise pricing.', 'info')
      return
    }
    await providerService.update(pid, { plan: plan.id })
    toast(`Switched to ${plan.name} plan!`, 'success')
    refetch()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription"
        description="Manage your WaterLink provider plan."
      />

      <div className="flex items-center gap-3 p-4 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 text-sm text-teal-900 dark:text-teal-200">
        <ShieldCheck size={18} className="text-teal-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
        <span>
          <strong>Note:</strong> Provider verification is never part of a paid plan. Verification is granted solely after document compliance review.
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {PLANS.map((plan) => (
          <Card key={plan.id} className={`p-5 flex flex-col ${plan.highlight ? 'border-primary-600 ring-2 ring-primary-500/20' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-[var(--text)]">{plan.name}</h3>
              {plan.id === currentPlan && <Badge label="Current Plan" color="green" dot={false} />}
            </div>
            <div className="mb-4">
              {plan.price === null ? (
                <span className="text-xl font-bold text-[var(--text)]">Custom</span>
              ) : (
                <span className="text-2xl font-bold text-[var(--text)] tabular-nums">
                  {plan.price === 0 ? 'Free' : formatCurrency(plan.price)}
                  {plan.price > 0 && <span className="text-sm font-normal text-[var(--muted)]">/mo</span>}
                </span>
              )}
            </div>
            <ul className="space-y-2 flex-1 mb-5">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-xs text-[var(--muted)]">
                  <Check size={13} className="text-emerald-500 mt-0.5 shrink-0" aria-hidden="true" /> {f}
                </li>
              ))}
            </ul>
            <Button
              variant={plan.id === currentPlan ? 'outline' : plan.highlight ? 'primary' : 'outline'}
              size="sm"
              disabled={plan.id === currentPlan}
              onClick={() => handleSelectPlan(plan)}
            >
              {plan.id === currentPlan ? 'Current Plan' : plan.price === null ? 'Contact Sales' : 'Select Plan'}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  )
}
