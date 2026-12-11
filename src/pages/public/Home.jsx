import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Truck, Drill, Wrench, Gauge, Sparkles, Filter, FlaskConical, Factory, CloudRain, Building2,
  ArrowRight, ShieldCheck, Clock, Star, Users, Search, MapPin, CheckCircle2,
} from 'lucide-react'
import { useDocumentTitle, useAsync } from '@/hooks'
import { CATEGORIES } from '@/data/categories'
import { providerService } from '@/services/categoryService'
import { WaveDivider } from '@/components/ui/BrandMark'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import Rating from '@/components/ui/Rating'
import Accordion from '@/components/ui/Accordion'
import SectionHeading from '@/components/ui/SectionHeading'
import Tabs from '@/components/ui/Tabs'
import { ROUTES } from '@/constants'

const ICON_MAP = { Truck, Drill, Wrench, Gauge, Sparkles, Filter, FlaskConical, Factory, CloudRain, Building2 }

const QUICK_ACTIONS = [
  { label: 'Book Tanker', slug: 'tanker-supply', icon: Truck },
  { label: 'Find Plumber', slug: 'plumbing', icon: Wrench },
  { label: 'Borewell Quote', slug: 'borewell', icon: Drill },
  { label: 'Test Water', slug: 'water-testing', icon: FlaskConical },
  { label: 'Clean Tank', slug: 'tank-cleaning', icon: Sparkles },
]

const AUDIENCE_TABS = [
  { value: 'households', label: 'Households' },
  { value: 'apartments', label: 'Apartments' },
  { value: 'industries', label: 'Industries' },
  { value: 'construction', label: 'Construction' },
  { value: 'agriculture', label: 'Agriculture' },
]

const AUDIENCE_CONTENT = {
  households: {
    title: 'Reliable daily & emergency home water care',
    points: ['Drinking water tankers with clear source details', 'Same-day plumbing & RO servicing', 'Mechanized overhead tank disinfection'],
  },
  apartments: {
    title: 'Scheduled bulk supply & STP maintenance for RWAs',
    points: ['Recurring daily/weekly tanker schedules', 'STP / ETP annual maintenance contracts', 'Consolidated GST invoicing for associations'],
  },
  industries: {
    title: 'High-capacity industrial water & effluent compliance',
    points: ['Effluent & sewage treatment engineering', 'High-volume process water tankers', 'NABL-accredited periodic lab testing'],
  },
  construction: {
    title: 'Non-potable curing water & site dewatering',
    points: ['10,000L & 20,000L tankers on flexible schedules', 'Submersible & dewatering pump rentals', 'Borewell & rainwater recharge pits'],
  },
  agriculture: {
    title: 'Borewell drilling, pump sizing & rainwater harvesting',
    points: ['Geological survey & deep borewell drilling', 'Solar & high-HP submersible pump setup', 'Farm pond & groundwater recharge systems'],
  },
}

const FAQS = [
  { question: 'How quickly do I receive quotations?', answer: 'Most requests receive 2 to 4 quotations from verified providers within 1 to 3 hours.' },
  { question: 'Are water quality reports included with tankers?', answer: 'Water quality reports are issued exclusively by qualified testing laboratories. You can book a lab test anytime from Water Testing.' },
  { question: 'Is there any fee to request quotes?', answer: 'No. Submitting a service request and comparing provider quotations is completely free for customers.' },
]

export default function Home() {
  useDocumentTitle('One Platform. Every Water Need.')
  const navigate = useNavigate()
  const [selectedCat, setSelectedCat] = useState('tanker-supply')
  const [city, setCity] = useState('Bengaluru')
  const [audience, setAudience] = useState('households')

  const { data: providers = [] } = useAsync(() => providerService.getAll(), [], { cacheKey: 'home_providers' })
  const featured = providers.filter((p) => p.sponsored || p.rating >= 4.6).slice(0, 4)

  const handleSmartSearch = (e) => {
    e.preventDefault()
    navigate(`/services/${selectedCat}?city=${encodeURIComponent(city)}`)
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-800 via-primary-700 to-teal-700 text-white pt-16 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 water-grid-pattern opacity-25 pointer-events-none" />
        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-blue-100">
            <ShieldCheck size={14} className="text-teal-300" aria-hidden="true" />
            Verified Water Service Marketplace Across India
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            One Platform. Every Water Need.
          </h1>
          <p className="text-blue-100 text-base sm:text-lg max-w-2xl mx-auto">
            Compare quotes from verified tanker suppliers, borewell experts, plumbers, RO technicians, and accredited water labs.
          </p>

          {/* Smart Search Bar */}
          <form
            onSubmit={handleSmartSearch}
            className="max-w-3xl mx-auto bg-[var(--surface)] text-[var(--text)] p-2 rounded-2xl shadow-lg border border-white/20 flex flex-col sm:flex-row gap-2"
          >
            <div className="flex items-center gap-2 px-3 py-2 flex-1 border-b sm:border-b-0 sm:border-r border-[var(--border)]">
              <Search size={16} className="text-[var(--muted)] shrink-0" aria-hidden="true" />
              <select
                aria-label="Select water service"
                value={selectedCat}
                onChange={(e) => setSelectedCat(e.target.value)}
                className="w-full bg-transparent text-sm font-medium focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 sm:w-48">
              <MapPin size={16} className="text-[var(--muted)] shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                aria-label="City"
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>
            <Button type="submit" size="md" rightIcon={ArrowRight}>
              Find Providers
            </Button>
          </form>

          {/* Quick-action tiles */}
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {QUICK_ACTIONS.map((qa) => (
              <button
                key={qa.slug}
                type="button"
                onClick={() => navigate(ROUTES.CUSTOMER_NEW_REQUEST, { state: { categoryId: qa.slug } })}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-medium transition-colors focus-ring"
              >
                <qa.icon size={15} className="text-teal-300" aria-hidden="true" />
                {qa.label}
              </button>
            ))}
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 text-[var(--bg)]">
          <WaveDivider />
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <SectionHeading
          eyebrow="10 Specialized Categories"
          title="Everything Water, Under One Roof"
          subtitle="Select a category to browse verified local providers or request custom quotations."
          align="center"
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORIES.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || Wrench
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => navigate(`/services/${cat.slug}`)}
                className="flex flex-col items-center gap-3 p-5 bg-[var(--surface)] rounded-2xl border border-[var(--border)] hover:border-primary-500 hover:shadow-md transition-all group text-center focus-ring"
              >
                <div className="p-3 rounded-xl bg-primary-50 dark:bg-primary-950/50 text-primary-600 dark:text-primary-400 group-hover:scale-110 transition-transform">
                  <Icon size={22} aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-sm font-semibold text-[var(--text)] group-hover:text-primary-600 dark:group-hover:text-primary-400">
                    {cat.name}
                  </span>
                  <span className="block text-[11px] text-[var(--muted)] mt-0.5 line-clamp-1">
                    {cat.subServices.length} services
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Who We Serve Tabs */}
      <section className="bg-[var(--surface-muted)]/60 py-16 px-4 border-y border-[var(--border)]">
        <div className="max-w-5xl mx-auto space-y-6">
          <SectionHeading
            eyebrow="Tailored Workflows"
            title="Built for Every Property & Scale"
            align="center"
          />
          <Card className="p-6 space-y-6">
            <Tabs tabs={AUDIENCE_TABS} active={audience} onChange={setAudience} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 space-y-3">
                <h3 className="text-lg font-bold text-[var(--text)]">{AUDIENCE_CONTENT[audience].title}</h3>
                <ul className="space-y-2">
                  {AUDIENCE_CONTENT[audience].points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-sm text-[var(--muted)]">
                      <CheckCircle2 size={16} className="text-teal-600 dark:text-teal-400 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex md:justify-end">
                <Button onClick={() => navigate(ROUTES.CUSTOMER_NEW_REQUEST)} rightIcon={ArrowRight}>
                  Request Quote
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Featured Providers */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Top Rated & Sponsored"
              title="Featured Water Professionals"
              subtitle="Document-verified vendors ready to respond to your request."
            />
            <Button variant="outline" onClick={() => navigate(ROUTES.SERVICES)}>
              Explore All
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featured.map((p) => (
              <Card key={p.id} hoverable className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <Avatar name={p.name} size="md" />
                    {p.sponsored && <Badge label="Sponsored" color="blue" dot={false} />}
                  </div>
                  <div>
                    <h3 className="font-semibold text-[var(--text)] truncate">{p.name}</h3>
                    <p className="text-xs text-[var(--muted)]">{p.city}, {p.state}</p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                    <Rating value={p.rating} showValue />
                    <span className="tabular-nums">{p.completedJobs} jobs</span>
                  </div>
                </div>
                <Button variant="outline" size="sm" fullWidth onClick={() => navigate(`/providers/${p.id}`)}>
                  View Profile
                </Button>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Trust & Testimonials */}
      <section className="bg-[var(--surface-muted)]/60 py-16 px-4 border-y border-[var(--border)]">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: ShieldCheck, title: 'Document Verified', desc: 'GST, trade license, and insurance checked by our ops team.' },
              { icon: Clock, title: 'Fast Quotations', desc: 'Compare multiple transparent quotes within hours.' },
              { icon: Star, title: 'Verified Reviews', desc: 'Ratings unlocked only after confirmed job completion.' },
              { icon: Users, title: 'End-to-End Tracking', desc: 'Live status timeline from dispatch to completion.' },
            ].map((item) => (
              <Card key={item.title} className="p-5">
                <div className="p-2.5 w-fit rounded-xl bg-primary-50 dark:bg-primary-950/50 text-primary-600 dark:text-primary-400 mb-3">
                  <item.icon size={20} aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-[var(--text)] mb-1">{item.title}</h3>
                <p className="text-sm text-[var(--muted)]">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 py-16 space-y-6">
        <SectionHeading title="Frequently Asked Questions" align="center" />
        <Accordion items={FAQS} />
      </section>

      {/* Provider CTA */}
      <section className="bg-gradient-to-r from-teal-700 to-primary-700 text-white py-14 px-4">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold">Grow Your Water Services Business</h2>
            <p className="text-teal-100 text-sm sm:text-base max-w-xl">
              Join hundreds of verified tanker, plumbing, borewell, and lab partners receiving qualified local enquiries.
            </p>
          </div>
          <Button
            size="lg"
            className="bg-white text-primary-700 hover:bg-blue-50 shrink-0"
            onClick={() => navigate('/register?role=provider')}
            rightIcon={ArrowRight}
          >
            Become a Provider
          </Button>
        </div>
      </section>
    </div>
  )
}
