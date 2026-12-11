import { VERIFICATION_STATUSES } from '@/constants'

const make = (id, name, categories, city, rating, reviews, verified, sponsored, plan) => ({
  id,
  name,
  categories,
  city,
  state: 'Karnataka',
  rating,
  reviewCount: reviews,
  verificationStatus: verified,
  sponsored,
  plan,
  phone: `+91 98${id.padStart(8, '0')}`,
  email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
  description: `${name} is a trusted water services provider in ${city} with years of experience.`,
  experience: Math.floor(Math.random() * 15) + 2,
  completedJobs: Math.floor(Math.random() * 300) + 50,
  responseTime: `${Math.floor(Math.random() * 3) + 1} hrs`,
  documents: [
    { name: 'GST Certificate', status: 'verified' },
    { name: 'Trade License', status: 'verified' },
    { name: 'Insurance', status: verified === VERIFICATION_STATUSES.VERIFIED ? 'verified' : 'pending' },
  ],
  serviceAreas: [city, 'Nearby Areas'],
  joinedDate: '2022-03-15',
})

export const PROVIDERS = [
  make('1', 'AquaFlow Services', ['tanker-supply', 'tank-cleaning'], 'Bengaluru', 4.7, 128, VERIFICATION_STATUSES.VERIFIED, true, 'business'),
  make('2', 'Ravi Plumbing Co.', ['plumbing', 'pumps'], 'Bengaluru', 4.5, 89, VERIFICATION_STATUSES.VERIFIED, false, 'premium'),
  make('3', 'Deepwell Borings', ['borewell'], 'Mysuru', 4.8, 203, VERIFICATION_STATUSES.VERIFIED, true, 'business'),
  make('4', 'PureWater Solutions', ['ro-purification', 'water-testing'], 'Bengaluru', 4.6, 156, VERIFICATION_STATUSES.VERIFIED, false, 'premium'),
  make('5', 'GreenEarth STP', ['stp-etp', 'industrial'], 'Bengaluru', 4.4, 67, VERIFICATION_STATUSES.VERIFIED, false, 'business'),
  make('6', 'RainHarvest India', ['rainwater-harvesting', 'borewell'], 'Hubballi', 4.3, 45, VERIFICATION_STATUSES.VERIFIED, false, 'premium'),
  make('7', 'City Tankers', ['tanker-supply'], 'Bengaluru', 4.2, 312, VERIFICATION_STATUSES.VERIFIED, true, 'business'),
  make('8', 'SwiftPlumb', ['plumbing'], 'Mangaluru', 4.1, 78, VERIFICATION_STATUSES.PENDING, false, 'free'),
  make('9', 'HydroTech Systems', ['pumps', 'industrial'], 'Bengaluru', 4.9, 94, VERIFICATION_STATUSES.VERIFIED, false, 'business'),
  make('10', 'CleanTank Pro', ['tank-cleaning'], 'Bengaluru', 4.5, 167, VERIFICATION_STATUSES.VERIFIED, true, 'premium'),
  make('11', 'AquaLab Testing', ['water-testing'], 'Bengaluru', 4.7, 88, VERIFICATION_STATUSES.VERIFIED, false, 'premium'),
  make('12', 'Infra Water Works', ['industrial', 'stp-etp'], 'Bengaluru', 4.3, 34, VERIFICATION_STATUSES.EXPIRED, false, 'free'),
]

export const getProviderById = (id) => PROVIDERS.find((p) => p.id === id)
export const getProvidersByCategory = (slug) => PROVIDERS.filter((p) => p.categories.includes(slug))
