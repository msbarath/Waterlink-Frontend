import { ROLES } from '@/constants'

export const DEMO_USERS = [
  { id: 'c1', email: 'customer@demo.com', password: 'demo123', role: ROLES.CUSTOMER, name: 'Priya Sharma' },
  { id: 'p1', email: 'provider@demo.com', password: 'demo123', role: ROLES.PROVIDER, name: 'Ravi Plumbing Co.', providerId: '2' },
  { id: 'a1', email: 'admin@demo.com', password: 'demo123', role: ROLES.ADMIN, name: 'Admin User' },
]

export const DEMO_CREDENTIALS = [
  { role: 'Customer', email: 'customer@demo.com', password: 'demo123' },
  { role: 'Provider', email: 'provider@demo.com', password: 'demo123' },
  { role: 'Admin', email: 'admin@demo.com', password: 'demo123' },
]
