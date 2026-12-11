export const STORAGE_KEYS = {
  DB: 'wl_db_v1',
  SESSION: 'wl_session',
  SIDEBAR_COLLAPSED: 'wl_sidebar_collapsed',
  REQUEST_DRAFT: 'wl_request_draft',
  SIMULATE_FAILURE: 'wl_sim_fail',
}

export const ROUTES = {
  HOME: '/',
  SERVICES: '/services',
  SERVICE_DETAIL: '/services/:slug',
  PROVIDER_PROFILE: '/providers/:id',
  PRICING: '/pricing',
  ABOUT: '/about',
  CONTACT: '/contact',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  TERMS: '/terms',
  PRIVACY: '/privacy',
  FORBIDDEN: '/403',
  NOTIFICATIONS: '/notifications',
  SUPPORT: '/support',

  CUSTOMER_DASHBOARD: '/dashboard',
  CUSTOMER_NEW_REQUEST: '/requests/new',
  CUSTOMER_REQUESTS: '/requests',
  CUSTOMER_REQUEST_DETAIL: '/requests/:id',
  CUSTOMER_BOOKINGS: '/bookings',
  CUSTOMER_BOOKING_DETAIL: '/bookings/:id',
  CUSTOMER_PAYMENTS: '/payments',
  CUSTOMER_ADDRESSES: '/addresses',
  CUSTOMER_REVIEWS: '/reviews',
  CUSTOMER_PROFILE: '/profile',

  PROVIDER_DASHBOARD: '/provider/dashboard',
  PROVIDER_ENQUIRIES: '/provider/enquiries',
  PROVIDER_ENQUIRY_DETAIL: '/provider/enquiries/:id',
  PROVIDER_BOOKINGS: '/provider/bookings',
  PROVIDER_EARNINGS: '/provider/earnings',
  PROVIDER_SUBSCRIPTION: '/provider/subscription',
  PROVIDER_PROFILE_EDIT: '/provider/profile',

  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_PROVIDERS: '/admin/providers',
  ADMIN_CUSTOMERS: '/admin/customers',
  ADMIN_BOOKINGS: '/admin/bookings',
  ADMIN_DISPUTES: '/admin/disputes',
  ADMIN_COMMISSION: '/admin/commission',
  ADMIN_AUDIT_LOGS: '/admin/audit-logs',
  ADMIN_SPONSORED: '/admin/sponsored',
}

export const ROLES = {
  CUSTOMER: 'customer',
  PROVIDER: 'provider',
  ADMIN: 'admin',
}

export const ROLE_DASHBOARDS = {
  [ROLES.CUSTOMER]: ROUTES.CUSTOMER_DASHBOARD,
  [ROLES.PROVIDER]: ROUTES.PROVIDER_DASHBOARD,
  [ROLES.ADMIN]: ROUTES.ADMIN_DASHBOARD,
}

export const BOOKING_STATUSES = {
  REQUEST_RECEIVED: 'request_received',
  QUOTATION_SUBMITTED: 'quotation_submitted',
  BOOKING_CONFIRMED: 'booking_confirmed',
  PROVIDER_ASSIGNED: 'provider_assigned',
  SERVICE_SCHEDULED: 'service_scheduled',
  WORK_STARTED: 'work_started',
  SERVICE_COMPLETED: 'service_completed',
  CUSTOMER_CONFIRMATION_PENDING: 'customer_confirmation_pending',
  CLOSED: 'closed',
  CANCELLED: 'cancelled',
}

export const BOOKING_STATUS_LABELS = {
  [BOOKING_STATUSES.REQUEST_RECEIVED]: 'Request Received',
  [BOOKING_STATUSES.QUOTATION_SUBMITTED]: 'Quotation Submitted',
  [BOOKING_STATUSES.BOOKING_CONFIRMED]: 'Booking Confirmed',
  [BOOKING_STATUSES.PROVIDER_ASSIGNED]: 'Provider Assigned',
  [BOOKING_STATUSES.SERVICE_SCHEDULED]: 'Service Scheduled',
  [BOOKING_STATUSES.WORK_STARTED]: 'Work Started',
  [BOOKING_STATUSES.SERVICE_COMPLETED]: 'Service Completed',
  [BOOKING_STATUSES.CUSTOMER_CONFIRMATION_PENDING]: 'Confirmation Pending',
  [BOOKING_STATUSES.CLOSED]: 'Closed',
  [BOOKING_STATUSES.CANCELLED]: 'Cancelled',
}

// Consistent semantic colors: gray pending, blue in progress, green completed/verified, amber attention, red rejected/cancelled
export const BOOKING_STATUS_COLORS = {
  [BOOKING_STATUSES.REQUEST_RECEIVED]: 'gray',
  [BOOKING_STATUSES.QUOTATION_SUBMITTED]: 'amber',
  [BOOKING_STATUSES.BOOKING_CONFIRMED]: 'blue',
  [BOOKING_STATUSES.PROVIDER_ASSIGNED]: 'blue',
  [BOOKING_STATUSES.SERVICE_SCHEDULED]: 'blue',
  [BOOKING_STATUSES.WORK_STARTED]: 'blue',
  [BOOKING_STATUSES.SERVICE_COMPLETED]: 'green',
  [BOOKING_STATUSES.CUSTOMER_CONFIRMATION_PENDING]: 'amber',
  [BOOKING_STATUSES.CLOSED]: 'green',
  [BOOKING_STATUSES.CANCELLED]: 'red',
}

export const VERIFICATION_STATUSES = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
  SUSPENDED: 'suspended',
}

export const VERIFICATION_STATUS_LABELS = {
  [VERIFICATION_STATUSES.PENDING]: 'Pending',
  [VERIFICATION_STATUSES.VERIFIED]: 'Verified',
  [VERIFICATION_STATUSES.REJECTED]: 'Rejected',
  [VERIFICATION_STATUSES.EXPIRED]: 'Expired',
  [VERIFICATION_STATUSES.SUSPENDED]: 'Suspended',
}

export const VERIFICATION_STATUS_COLORS = {
  [VERIFICATION_STATUSES.PENDING]: 'gray',
  [VERIFICATION_STATUSES.VERIFIED]: 'green',
  [VERIFICATION_STATUSES.REJECTED]: 'red',
  [VERIFICATION_STATUSES.EXPIRED]: 'amber',
  [VERIFICATION_STATUSES.SUSPENDED]: 'red',
}

export const DISPUTE_STATUSES = {
  OPEN: 'open',
  UNDER_REVIEW: 'under_review',
  RESOLVED: 'resolved',
}

export const DISPUTE_STATUS_COLORS = {
  [DISPUTE_STATUSES.OPEN]: 'red',
  [DISPUTE_STATUSES.UNDER_REVIEW]: 'amber',
  [DISPUTE_STATUSES.RESOLVED]: 'green',
}

export const WATER_TYPES = {
  POTABLE: 'potable',
  NON_POTABLE: 'non_potable',
}

export const WATER_TYPE_LABELS = {
  [WATER_TYPES.POTABLE]: 'Drinking Water (Potable)',
  [WATER_TYPES.NON_POTABLE]: 'Non-Potable Water',
}

export const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI (GPay, PhonePe, Paytm)', description: 'Instant payment via UPI ID or QR' },
  { id: 'card', label: 'Credit / Debit Card', description: 'Visa, Mastercard, RuPay' },
  { id: 'netbanking', label: 'Net Banking', description: 'All major Indian banks' },
  { id: 'pay_after_service', label: 'Pay After Service', description: 'Pay upon work completion' },
]

export const DEFAULT_COMMISSION_RATES = [
  { id: 'tanker-supply', name: 'Tanker Supply', rate: 8 },
  { id: 'borewell', name: 'Borewell', rate: 6 },
  { id: 'plumbing', name: 'Plumbing', rate: 10 },
  { id: 'pumps', name: 'Pumps', rate: 8 },
  { id: 'tank-cleaning', name: 'Tank Cleaning', rate: 10 },
  { id: 'ro-purification', name: 'RO / Purification', rate: 10 },
  { id: 'water-testing', name: 'Water Testing', rate: 12 },
  { id: 'stp-etp', name: 'STP / ETP', rate: 5 },
  { id: 'rainwater-harvesting', name: 'Rainwater Harvesting', rate: 6 },
  { id: 'industrial', name: 'Industrial', rate: 4 },
]
