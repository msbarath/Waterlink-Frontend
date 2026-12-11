import { DEMO_USERS } from '@/config/demoUsers'
import { PROVIDERS } from '@/data/providers'
import { REQUESTS, QUOTATIONS, BOOKINGS, REVIEWS, ADDRESSES, PAYMENTS } from '@/data'
import { DEFAULT_COMMISSION_RATES, STORAGE_KEYS, DISPUTE_STATUSES } from '@/constants'

const INITIAL_CUSTOMERS = Array.from({ length: 12 }, (_, i) => ({
  id: i === 0 ? 'c1' : `cust-${i + 1}`,
  name: [
    'Priya Sharma', 'Rahul Verma', 'Anita Nair', 'Suresh Kumar',
    'Deepa Rao', 'Vikram Singh', 'Meena Pillai', 'Arjun Reddy',
    'Kavitha Iyer', 'Mohan Das', 'Sunita Joshi', 'Rajan Patel',
  ][i],
  email: i === 0 ? 'customer@demo.com' : `user${i + 1}@example.com`,
  phone: `+91 98450${String(10000 + i * 111).slice(0, 5)}`,
  city: [
    'Bengaluru', 'Mumbai', 'Chennai', 'Hyderabad', 'Pune', 'Bengaluru',
    'Kochi', 'Bengaluru', 'Chennai', 'Bengaluru', 'Pune', 'Ahmedabad',
  ][i],
  requests: [8, 3, 5, 2, 7, 1, 4, 6, 2, 3, 5, 1][i],
  plan: [
    'basic', 'home-plus', 'basic', 'business', 'home-plus', 'basic',
    'basic', 'home-plus', 'basic', 'basic', 'home-plus', 'basic',
  ][i],
  status: i === 3 ? 'suspended' : 'active',
  joinedDate: `2024-0${(i % 4) + 1}-${String((i % 20) + 5).padStart(2, '0')}`,
}))

const INITIAL_DISPUTES = [
  {
    id: 'dis-1',
    bookingId: 'bk-3',
    customerId: 'c1',
    providerId: '3',
    reason: 'Work not completed as agreed',
    status: DISPUTE_STATUSES.OPEN,
    createdAt: '2024-05-02',
    resolutionNote: '',
    messages: [
      { id: 'm1', sender: 'Customer', text: 'Drilling stopped at 220ft instead of 300ft.', timestamp: '2024-05-02T10:15:00Z' },
      { id: 'm2', sender: 'Provider', text: 'Hard rock layer reached; awaiting customer approval for extra bit charges.', timestamp: '2024-05-02T14:30:00Z' },
    ],
  },
  {
    id: 'dis-2',
    bookingId: 'bk-7',
    customerId: 'c1',
    providerId: '7',
    reason: 'Tanker delivered late by 4 hours',
    status: DISPUTE_STATUSES.RESOLVED,
    createdAt: '2024-05-04',
    resolutionNote: 'Partial fee waiver of ₹200 credited to customer.',
    messages: [
      { id: 'm3', sender: 'Customer', text: 'Tanker arrived 4 hours past the promised slot.', timestamp: '2024-05-04T16:00:00Z' },
      { id: 'm4', sender: 'Admin', text: 'Verified GPS delay; ₹200 credit issued.', timestamp: '2024-05-05T11:00:00Z' },
    ],
  },
  {
    id: 'dis-3',
    bookingId: 'bk-5',
    customerId: 'c1',
    providerId: '9',
    reason: 'Extra charges not disclosed upfront',
    status: DISPUTE_STATUSES.UNDER_REVIEW,
    createdAt: '2024-05-09',
    resolutionNote: '',
    messages: [
      { id: 'm5', sender: 'Customer', text: 'Technician asked for ₹2,000 extra for cable length.', timestamp: '2024-05-09T12:20:00Z' },
    ],
  },
]

const INITIAL_NOTIFICATIONS = [
  { id: 'not-1', userId: 'c1', title: 'New quotation received', message: 'AquaFlow Services submitted a quote of ₹2,000 for Drinking Water Tanker.', read: false, createdAt: '2024-05-10T09:30:00Z', link: '/requests/req-1' },
  { id: 'not-2', userId: 'c1', title: 'Service completed', message: 'City Tankers marked Drinking Water Tanker as completed. Confirm to release payment.', read: false, createdAt: '2024-05-09T17:15:00Z', link: '/bookings/bk-7' },
  { id: 'not-3', userId: 'c1', title: 'Payment successful', message: 'Payment of ₹1,500 for Water Testing was confirmed.', read: true, createdAt: '2024-04-12T11:00:00Z', link: '/payments' },
  { id: 'not-4', userId: 'p1', title: 'New service enquiry', message: 'A customer in Bengaluru requested Pipe Leak Repair.', read: false, createdAt: '2024-05-10T08:45:00Z', link: '/provider/enquiries' },
  { id: 'not-5', userId: 'p1', title: 'Booking confirmed', message: 'Priya Sharma confirmed your quotation for Pipe Leak Repair.', read: false, createdAt: '2024-05-06T10:00:00Z', link: '/provider/bookings' },
  { id: 'not-6', userId: 'a1', title: 'Provider awaiting verification', message: 'SwiftPlumb submitted documents for verification review.', read: false, createdAt: '2024-05-10T10:00:00Z', link: '/admin/providers' },
  { id: 'not-7', userId: 'a1', title: 'New dispute opened', message: 'Dispute #dis-1 opened for booking bk-3.', read: false, createdAt: '2024-05-02T10:30:00Z', link: '/admin/disputes' },
]

const INITIAL_AUDIT_LOGS = [
  { id: 'aud-1', actor: 'Admin User', action: 'Verified provider', target: 'AquaFlow Services', note: 'All GST and trade documents verified.', timestamp: '2024-05-01T09:00:00Z' },
  { id: 'aud-2', actor: 'Admin User', action: 'Resolved dispute', target: 'dis-2 (bk-7)', note: 'Partial fee waiver of ₹200 credited.', timestamp: '2024-05-05T11:00:00Z' },
  { id: 'aud-3', actor: 'Admin User', action: 'Updated commission', target: 'Water Testing', note: 'Set rate to 12%.', timestamp: '2024-05-06T15:20:00Z' },
]

const INITIAL_SUPPORT_TICKETS = [
  { id: 'tkt-1', userId: 'c1', subject: 'Invoice GST number update', category: 'Billing', status: 'open', message: 'Please add our apartment association GSTIN to future invoices.', createdAt: '2024-05-08T14:00:00Z' },
]

function buildSeedData() {
  return {
    version: 1,
    users: DEMO_USERS.map((u) => ({ ...u })),
    providers: PROVIDERS.map((p) => ({ ...p })),
    customers: INITIAL_CUSTOMERS.map((c) => ({ ...c })),
    requests: REQUESTS.map((r) => ({ ...r })),
    quotations: QUOTATIONS.map((q) => ({ ...q })),
    bookings: BOOKINGS.map((b) => ({ ...b })),
    reviews: REVIEWS.map((r) => ({ ...r })),
    addresses: ADDRESSES.map((a) => ({ ...a })),
    payments: PAYMENTS.map((p) => ({ ...p })),
    disputes: INITIAL_DISPUTES.map((d) => ({ ...d })),
    commissionRates: DEFAULT_COMMISSION_RATES.map((c) => ({ ...c })),
    notifications: INITIAL_NOTIFICATIONS.map((n) => ({ ...n })),
    auditLogs: INITIAL_AUDIT_LOGS.map((a) => ({ ...a })),
    supportTickets: INITIAL_SUPPORT_TICKETS.map((t) => ({ ...t })),
  }
}

function readDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DB)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.version === 1) return parsed
    }
  } catch {
    // fall through to seed
  }
  const seed = buildSeedData()
  writeDb(seed)
  return seed
}

function writeDb(data) {
  try {
    localStorage.setItem(STORAGE_KEYS.DB, JSON.stringify(data))
  } catch {
    // ignore quota errors in restricted environments
  }
}

export const db = {
  getCollection(name) {
    const data = readDb()
    return Array.isArray(data[name]) ? data[name] : []
  },
  setCollection(name, items) {
    const data = readDb()
    data[name] = items
    writeDb(data)
    return items
  },
  updateCollection(name, updater) {
    const current = this.getCollection(name)
    const next = updater(current)
    return this.setCollection(name, next)
  },
  resetDemoData() {
    const seed = buildSeedData()
    writeDb(seed)
    return seed
  },
}
