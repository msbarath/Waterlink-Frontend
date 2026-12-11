import { BOOKING_STATUSES } from '@/constants'

export const REQUESTS = [
  { id: 'req-1', customerId: 'c1', categoryId: 'tanker-supply', subService: 'Drinking Water Tanker', status: BOOKING_STATUSES.QUOTATION_SUBMITTED, createdAt: '2024-05-01', address: '12 MG Road, Bengaluru', details: { waterType: 'potable', quantity: 5000, tankerSize: '5000L', frequency: 'once' }, quotations: ['q1', 'q2', 'q3'] },
  { id: 'req-2', customerId: 'c1', categoryId: 'plumbing', subService: 'Pipe Leak Repair', status: BOOKING_STATUSES.BOOKING_CONFIRMED, createdAt: '2024-05-05', address: '12 MG Road, Bengaluru', details: { issueType: 'leak', urgency: 'same-day' }, quotations: ['q4'] },
  { id: 'req-3', customerId: 'c1', categoryId: 'tank-cleaning', subService: 'Overhead Tank Cleaning', status: BOOKING_STATUSES.SERVICE_COMPLETED, createdAt: '2024-04-20', address: '12 MG Road, Bengaluru', details: { tankType: 'overhead', capacity: 1000 }, quotations: ['q5'] },
  { id: 'req-4', customerId: 'c1', categoryId: 'ro-purification', subService: 'RO System Installation', status: BOOKING_STATUSES.REQUEST_RECEIVED, createdAt: '2024-05-10', address: '12 MG Road, Bengaluru', details: { systemType: 'ro-uv', capacity: 50 }, quotations: [] },
  { id: 'req-5', customerId: 'c1', categoryId: 'borewell', subService: 'New Borewell Drilling', status: BOOKING_STATUSES.WORK_STARTED, createdAt: '2024-04-28', address: '45 Whitefield, Bengaluru', details: { depth: 300, diameter: '6', soilType: 'hard' }, quotations: ['q6'] },
  { id: 'req-6', customerId: 'c1', categoryId: 'water-testing', subService: 'Drinking Water Test (Basic)', status: BOOKING_STATUSES.CLOSED, createdAt: '2024-04-10', address: '12 MG Road, Bengaluru', details: { testType: 'basic', sampleSource: 'borewell' }, quotations: ['q7'] },
  { id: 'req-7', customerId: 'c1', categoryId: 'pumps', subService: 'Submersible Pump Installation', status: BOOKING_STATUSES.PROVIDER_ASSIGNED, createdAt: '2024-05-08', address: '45 Whitefield, Bengaluru', details: { pumpType: 'submersible', hp: '1' }, quotations: ['q8'] },
  { id: 'req-8', customerId: 'c1', categoryId: 'tanker-supply', subService: 'Construction Water Tanker', status: BOOKING_STATUSES.SERVICE_SCHEDULED, createdAt: '2024-05-09', address: '78 Koramangala, Bengaluru', details: { waterType: 'non_potable', quantity: 10000, tankerSize: '10000L', frequency: 'daily' }, quotations: ['q9'] },
]

export const QUOTATIONS = [
  { id: 'q1', requestId: 'req-1', providerId: '1', price: 1800, estimatedTime: '2 hours', availability: '2024-05-03', extraCharges: 200, terms: 'Payment on delivery. GST extra.', submittedAt: '2024-05-02' },
  { id: 'q2', requestId: 'req-1', providerId: '7', price: 1600, estimatedTime: '3 hours', availability: '2024-05-03', extraCharges: 0, terms: 'Advance 50% required.', submittedAt: '2024-05-02' },
  { id: 'q3', requestId: 'req-1', providerId: '10', price: 2000, estimatedTime: '1.5 hours', availability: '2024-05-02', extraCharges: 100, terms: 'Full payment upfront.', submittedAt: '2024-05-02' },
  { id: 'q4', requestId: 'req-2', providerId: '2', price: 850, estimatedTime: '1 hour', availability: '2024-05-06', extraCharges: 150, terms: 'Parts cost extra.', submittedAt: '2024-05-05' },
  { id: 'q5', requestId: 'req-3', providerId: '10', price: 1200, estimatedTime: '3 hours', availability: '2024-04-22', extraCharges: 0, terms: 'Includes disinfection.', submittedAt: '2024-04-21' },
  { id: 'q6', requestId: 'req-5', providerId: '3', price: 85000, estimatedTime: '3 days', availability: '2024-04-30', extraCharges: 5000, terms: 'Drilling charges per foot. Casing extra.', submittedAt: '2024-04-29' },
  { id: 'q7', requestId: 'req-6', providerId: '11', price: 1500, estimatedTime: '24 hrs report', availability: '2024-04-12', extraCharges: 0, terms: 'Lab certified report included.', submittedAt: '2024-04-11' },
  { id: 'q8', requestId: 'req-7', providerId: '9', price: 12000, estimatedTime: '1 day', availability: '2024-05-10', extraCharges: 2000, terms: 'Pump cost not included.', submittedAt: '2024-05-09' },
  { id: 'q9', requestId: 'req-8', providerId: '1', price: 2200, estimatedTime: '2 hours/day', availability: '2024-05-11', extraCharges: 0, terms: 'Weekly billing.', submittedAt: '2024-05-10' },
]

const makeEvents = (statuses, baseDate) =>
  statuses.map((status, i) => ({
    status,
    timestamp: new Date(new Date(baseDate).getTime() + i * 3600000 * 6).toISOString(),
    note: '',
  }))

export const BOOKINGS = [
  { id: 'bk-1', requestId: 'req-2', customerId: 'c1', providerId: '2', categoryId: 'plumbing', subService: 'Pipe Leak Repair', amount: 1000, scheduledDate: '2024-05-06', status: BOOKING_STATUSES.BOOKING_CONFIRMED, events: makeEvents([BOOKING_STATUSES.REQUEST_RECEIVED, BOOKING_STATUSES.QUOTATION_SUBMITTED, BOOKING_STATUSES.BOOKING_CONFIRMED], '2024-05-05') },
  { id: 'bk-2', requestId: 'req-3', customerId: 'c1', providerId: '10', categoryId: 'tank-cleaning', subService: 'Overhead Tank Cleaning', amount: 1200, scheduledDate: '2024-04-22', status: BOOKING_STATUSES.CLOSED, events: makeEvents(Object.values(BOOKING_STATUSES), '2024-04-20') },
  { id: 'bk-3', requestId: 'req-5', customerId: 'c1', providerId: '3', categoryId: 'borewell', subService: 'New Borewell Drilling', amount: 90000, scheduledDate: '2024-04-30', status: BOOKING_STATUSES.WORK_STARTED, events: makeEvents([BOOKING_STATUSES.REQUEST_RECEIVED, BOOKING_STATUSES.QUOTATION_SUBMITTED, BOOKING_STATUSES.BOOKING_CONFIRMED, BOOKING_STATUSES.PROVIDER_ASSIGNED, BOOKING_STATUSES.SERVICE_SCHEDULED, BOOKING_STATUSES.WORK_STARTED], '2024-04-28') },
  { id: 'bk-4', requestId: 'req-6', customerId: 'c1', providerId: '11', categoryId: 'water-testing', subService: 'Drinking Water Test', amount: 1500, scheduledDate: '2024-04-12', status: BOOKING_STATUSES.CLOSED, events: makeEvents(Object.values(BOOKING_STATUSES), '2024-04-10') },
  { id: 'bk-5', requestId: 'req-7', customerId: 'c1', providerId: '9', categoryId: 'pumps', subService: 'Submersible Pump Installation', amount: 14000, scheduledDate: '2024-05-10', status: BOOKING_STATUSES.PROVIDER_ASSIGNED, events: makeEvents([BOOKING_STATUSES.REQUEST_RECEIVED, BOOKING_STATUSES.QUOTATION_SUBMITTED, BOOKING_STATUSES.BOOKING_CONFIRMED, BOOKING_STATUSES.PROVIDER_ASSIGNED], '2024-05-08') },
  { id: 'bk-6', requestId: 'req-8', customerId: 'c1', providerId: '1', categoryId: 'tanker-supply', subService: 'Construction Water Tanker', amount: 2200, scheduledDate: '2024-05-11', status: BOOKING_STATUSES.SERVICE_SCHEDULED, events: makeEvents([BOOKING_STATUSES.REQUEST_RECEIVED, BOOKING_STATUSES.QUOTATION_SUBMITTED, BOOKING_STATUSES.BOOKING_CONFIRMED, BOOKING_STATUSES.PROVIDER_ASSIGNED, BOOKING_STATUSES.SERVICE_SCHEDULED], '2024-05-09') },
  { id: 'bk-7', requestId: 'req-1', customerId: 'c1', providerId: '7', categoryId: 'tanker-supply', subService: 'Drinking Water Tanker', amount: 1600, scheduledDate: '2024-05-03', status: BOOKING_STATUSES.SERVICE_COMPLETED, events: makeEvents([BOOKING_STATUSES.REQUEST_RECEIVED, BOOKING_STATUSES.QUOTATION_SUBMITTED, BOOKING_STATUSES.BOOKING_CONFIRMED, BOOKING_STATUSES.PROVIDER_ASSIGNED, BOOKING_STATUSES.SERVICE_SCHEDULED, BOOKING_STATUSES.WORK_STARTED, BOOKING_STATUSES.SERVICE_COMPLETED], '2024-05-01') },
  { id: 'bk-8', requestId: 'req-4', customerId: 'c1', providerId: '4', categoryId: 'ro-purification', subService: 'RO System Installation', amount: 8500, scheduledDate: '2024-05-15', status: BOOKING_STATUSES.REQUEST_RECEIVED, events: makeEvents([BOOKING_STATUSES.REQUEST_RECEIVED], '2024-05-10') },
]

export const REVIEWS = [
  { id: 'rv-1', bookingId: 'bk-2', customerId: 'c1', providerId: '10', rating: 5, comment: 'Excellent service. Tank was thoroughly cleaned and disinfected.', createdAt: '2024-04-25' },
  { id: 'rv-2', bookingId: 'bk-4', customerId: 'c1', providerId: '11', rating: 4, comment: 'Detailed water quality report delivered on time.', createdAt: '2024-04-15' },
  { id: 'rv-3', bookingId: 'bk-1', customerId: 'c1', providerId: '2', rating: 4, comment: 'Fixed the leak quickly. Professional team.', createdAt: '2024-05-07' },
  { id: 'rv-4', bookingId: 'bk-7', customerId: 'c1', providerId: '7', rating: 3, comment: 'Delivery was slightly delayed but water quality was good.', createdAt: '2024-05-04' },
  { id: 'rv-5', bookingId: 'bk-3', customerId: 'c1', providerId: '3', rating: 5, comment: 'Excellent borewell drilling. Hit water at 180 feet.', createdAt: '2024-05-02' },
  { id: 'rv-6', bookingId: 'bk-5', customerId: 'c1', providerId: '9', rating: 4, comment: 'Pump installed correctly. Works perfectly.', createdAt: '2024-05-12' },
  { id: 'rv-7', bookingId: 'bk-6', customerId: 'c1', providerId: '1', rating: 5, comment: 'Reliable daily tanker service. Always on time.', createdAt: '2024-05-13' },
  { id: 'rv-8', bookingId: 'bk-8', customerId: 'c1', providerId: '4', rating: 4, comment: 'RO system installed neatly. Good after-sales support.', createdAt: '2024-05-16' },
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `rv-${i + 9}`,
    bookingId: `bk-${(i % 8) + 1}`,
    customerId: 'c1',
    providerId: String((i % 12) + 1),
    rating: [3, 4, 4, 5, 5, 4, 3, 5, 4, 4, 5, 3][i],
    comment: ['Good service overall.', 'Would recommend.', 'Timely and professional.', 'Very satisfied.', 'Quality work done.', 'Reasonable pricing.', 'Decent service.', 'Excellent team.', 'On time delivery.', 'Clean and efficient.', 'Best in the area.', 'Average experience.'][i],
    createdAt: `2024-0${(i % 4) + 1}-${String((i % 28) + 1).padStart(2, '0')}`,
  })),
]

export const ADDRESSES = [
  { id: 'addr-1', customerId: 'c1', label: 'Home', line1: '12 MG Road', line2: 'Shivajinagar', city: 'Bengaluru', state: 'Karnataka', pincode: '560001', isDefault: true },
  { id: 'addr-2', customerId: 'c1', label: 'Office', line1: '45 Whitefield Main Road', line2: 'ITPL', city: 'Bengaluru', state: 'Karnataka', pincode: '560066', isDefault: false },
  { id: 'addr-3', customerId: 'c1', label: 'Site', line1: '78 Koramangala 5th Block', line2: '', city: 'Bengaluru', state: 'Karnataka', pincode: '560095', isDefault: false },
]

export const PAYMENTS = [
  { id: 'pay-1', bookingId: 'bk-2', amount: 1000, status: 'paid', method: 'UPI', date: '2024-05-06' },
  { id: 'pay-2', bookingId: 'bk-4', amount: 1500, status: 'paid', method: 'Net Banking', date: '2024-04-12' },
  { id: 'pay-3', bookingId: 'bk-3', amount: 45000, status: 'paid', method: 'Bank Transfer', date: '2024-04-30' },
  { id: 'pay-4', bookingId: 'bk-3', amount: 45000, status: 'pending', method: 'Bank Transfer', date: '2024-05-05' },
  { id: 'pay-5', bookingId: 'bk-7', amount: 1600, status: 'paid', method: 'UPI', date: '2024-05-03' },
  { id: 'pay-6', bookingId: 'bk-5', amount: 7000, status: 'paid', method: 'Card', date: '2024-05-08' },
  { id: 'pay-7', bookingId: 'bk-5', amount: 7000, status: 'pending', method: 'Card', date: '2024-05-10' },
  { id: 'pay-8', bookingId: 'bk-8', amount: 4250, status: 'paid', method: 'UPI', date: '2024-05-10' },
]
