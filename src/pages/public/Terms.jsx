import { useDocumentTitle } from '@/hooks'
import PageHeader from '@/components/ui/PageHeader'
import Card from '@/components/ui/Card'

const SECTIONS = [
  {
    title: '1. Platform Role & Scope',
    body: 'WaterLink operates a digital marketplace connecting residential, commercial, and industrial customers in India with independent water service providers including tanker suppliers, borewell contractors, plumbers, and NABL-accredited testing laboratories.',
  },
  {
    title: '2. Quotations, Bookings & Pricing',
    body: 'All service quotations are issued directly by providers and include base charges, disclosed extra charges, and estimated timelines. Confirming a quotation creates a binding service booking subject to cancellation windows.',
  },
  {
    title: '3. Water Quality & Lab Certification',
    body: 'Drinking water quality reports and potability certifications are issued solely by qualified water testing laboratories. Tanker suppliers and treatment vendors must not misrepresent unverified water as lab-certified.',
  },
  {
    title: '4. Payments & Commission',
    body: 'Payments may be settled via UPI, Card, Net Banking, or Pay After Service. WaterLink deducts the applicable category commission prior to provider settlement.',
  },
  {
    title: '5. Disputes & Resolution',
    body: 'Customers and providers may raise disputes on active or recently completed bookings. WaterLink operations reviews evidence logs and issues binding resolution notes.',
  },
]

export default function Terms() {
  useDocumentTitle('Terms of Service')
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <PageHeader
        title="Terms of Service"
        description="Last updated: May 2024 • WaterLink Technologies Pvt. Ltd."
      />
      <Card className="p-6 sm:p-8 space-y-6">
        {SECTIONS.map((s) => (
          <section key={s.title} className="space-y-1.5">
            <h2 className="text-base font-semibold text-[var(--text)]">{s.title}</h2>
            <p className="text-sm text-[var(--muted)] leading-relaxed">{s.body}</p>
          </section>
        ))}
      </Card>
    </div>
  )
}
