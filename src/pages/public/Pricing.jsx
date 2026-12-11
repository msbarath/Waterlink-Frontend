import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Minus, ShieldCheck } from 'lucide-react'
import { useDocumentTitle } from '@/hooks'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { formatCurrency } from '@/utils'
import clsx from 'clsx'

const PROVIDER_PLANS = [
  { name: 'Free', price: 0, period: 'forever', features: ['Up to 5 enquiries/month', 'Basic profile listing', 'Standard support'], highlight: false },
  { name: 'Premium', price: 499, period: 'month', features: ['Unlimited enquiries', 'Priority listing', 'Analytics dashboard', 'Email & chat support'], highlight: false },
  { name: 'Business', price: 1499, period: 'month', features: ['Everything in Premium', 'Sponsored listing credits', 'Dedicated account manager', 'Multi-staff dispatch'], highlight: true },
  { name: 'Enterprise', price: null, period: 'custom', features: ['Custom enquiry volume', 'API & ERP integration', 'SLA guarantee', 'On-site onboarding'], highlight: false },
]

const CUSTOMER_PLANS = [
  { name: 'Basic', price: 0, period: 'forever', features: ['Access all 10 categories', 'Up to 3 active requests', 'Standard support'], highlight: false },
  { name: 'Home Plus', price: 99, period: 'month', features: ['Unlimited requests', 'Priority matching', 'Saved addresses', 'Annual service reminders'], highlight: false },
  { name: 'Business', price: 999, period: 'month', features: ['Everything in Home Plus', 'Multiple properties', 'GST consolidated invoicing', 'Dedicated manager'], highlight: true },
  { name: 'Enterprise', price: null, period: 'custom', features: ['Custom volume', 'API integration', 'SLA guarantee', 'Custom reporting'], highlight: false },
]

const COMPARISON_ROWS = {
  providers: [
    { feature: 'Monthly enquiries', values: ['5 / mo', 'Unlimited', 'Unlimited', 'Custom'] },
    { feature: 'Document verification', values: ['Required (Free)', 'Required (Free)', 'Required (Free)', 'Required (Free)'] },
    { feature: 'Analytics & earnings chart', values: [false, true, true, true] },
    { feature: 'Sponsored placement', values: [false, false, true, true] },
    { feature: 'Dedicated support', values: [false, false, true, true] },
  ],
  customers: [
    { feature: 'Active service requests', values: ['3', 'Unlimited', 'Unlimited', 'Unlimited'] },
    { feature: 'Quote comparison', values: [true, true, true, true] },
    { feature: 'Recurring tanker schedule', values: [false, true, true, true] },
    { feature: 'Multi-site GST billing', values: [false, false, true, true] },
    { feature: 'Dedicated account manager', values: [false, false, true, true] },
  ],
}

export default function Pricing() {
  useDocumentTitle('Pricing')
  const navigate = useNavigate()
  const [audience, setAudience] = useState('providers')

  const plans = audience === 'providers' ? PROVIDER_PLANS : CUSTOMER_PLANS
  const rows = COMPARISON_ROWS[audience]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text)]">Simple, Transparent Pricing</h1>
        <p className="text-[var(--muted)] max-w-xl mx-auto">
          Essential water services remain free. Upgrade only when you need higher volume or business tools.
        </p>

        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1 shadow-xs" role="group" aria-label="Select pricing audience">
          {[
            { id: 'providers', label: 'For Providers' },
            { id: 'customers', label: 'For Customers' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAudience(tab.id)}
              className={clsx(
                'px-5 py-2 rounded-lg text-sm font-medium transition-colors focus-ring',
                audience === tab.id
                  ? 'bg-primary-600 text-white dark:bg-primary-500'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={clsx(
              'p-6 flex flex-col',
              plan.highlight && 'border-primary-600 ring-2 ring-primary-500/20 dark:border-primary-400'
            )}
          >
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-[var(--text)]">{plan.name}</h2>
              {plan.highlight && <Badge label="Popular" color="blue" dot={false} />}
            </div>
            <div className="mb-5">
              {plan.price === null ? (
                <span className="text-2xl font-bold text-[var(--text)]">Custom</span>
              ) : (
                <span className="text-3xl font-bold text-[var(--text)] tabular-nums">
                  {plan.price === 0 ? 'Free' : formatCurrency(plan.price)}
                  {plan.price > 0 && <span className="text-sm font-normal text-[var(--muted)]">/{plan.period}</span>}
                </span>
              )}
            </div>
            <ul className="space-y-2.5 flex-1 mb-6">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-[var(--muted)]">
                  <Check size={15} className="text-emerald-500 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Button
              variant={plan.highlight ? 'primary' : 'outline'}
              onClick={() => navigate(audience === 'providers' ? '/register?role=provider' : '/register')}
            >
              {plan.price === null ? 'Contact Sales' : 'Get Started'}
            </Button>
          </Card>
        ))}
      </div>

      {audience === 'providers' && (
        <div className="flex items-center gap-3 p-4 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 text-sm text-teal-900 dark:text-teal-200">
          <ShieldCheck size={18} className="text-teal-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
          <span>
            <strong>Verification is never paid:</strong> Provider verification is earned strictly through document review and compliance—never sold as part of any subscription tier.
          </span>
        </div>
      )}

      {/* Feature Comparison Table */}
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border)]">
          <h2 className="text-base font-semibold text-[var(--text)]">Plan Comparison</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--surface-muted)] border-b border-[var(--border)]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-[var(--muted)] uppercase">Feature</th>
                {plans.map((p) => (
                  <th key={p.name} className="px-4 py-3 text-center text-xs font-semibold text-[var(--text)] uppercase">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {rows.map((r) => (
                <tr key={r.feature}>
                  <td className="px-6 py-3.5 font-medium text-[var(--text)]">{r.feature}</td>
                  {r.values.map((val, i) => (
                    <td key={i} className="px-4 py-3.5 text-center text-[var(--muted)]">
                      {typeof val === 'boolean' ? (
                        val ? (
                          <Check size={16} className="text-emerald-500 mx-auto" aria-label="Included" />
                        ) : (
                          <Minus size={16} className="text-slate-300 dark:text-slate-600 mx-auto" aria-label="Not included" />
                        )
                      ) : (
                        <span>{val}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
