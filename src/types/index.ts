export type Role = 'admin' | 'manager' | 'driver'

export interface User {
  id: number
  name: string
  email: string
  role: Role
}

export interface AuthResponse {
  token: string
  refreshToken: string
  user: User
}

export interface LoginRequest {
  email: string
  password: string
}

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}

// ── Truck ─────────────────────────────────────────────────
export interface Truck {
  id: number
  code: string
  model: string
  licensePlate: string
  currentOdometer: number
  tankCapacity: number
  isDeleted: boolean
}

export interface CreateTruckDto {
  code: string
  model: string
  plate: string
  lastOdometer: number
  tankCapacity: number
}

export interface UpdateTruckDto extends CreateTruckDto {}

export interface AssignDriversDto {
  driverIds: number[]
}

export interface AssignmentHistory {
  id: number
  driverId: number
  driverName: string
  assignedAt: string
  unassignedAt: string | null
  isActive: boolean
}

// ── Driver ─────────────────────────────────────────────────
export interface Driver {
  id: number
  name: string
  email: string
  role: 'driver'
  isActive: boolean
  assignedTrucks: string[]
}

export interface CreateDriverDto {
  name: string
  email: string
  password: string
}

export interface DriverNote {
  id: number
  driverId: number
  driverName: string
  managerId: number
  managerName: string
  note: string
  category: 'Performance' | 'Warning' | 'Commendation'
  createdAt: string
}

export interface DriverPerformance {
  driverId: number
  driverName: string
  rank: number
  score: number
  badge: string
  totalLogs: number
  totalFuel: number
  totalCost: number
  avgMileage: number
  suspiciousCount: number
  costPerKm: number
  mileageTrend: { month: string; avgMileage: number; logCount: number }[]
}

// ── Manager ─────────────────────────────────────────────────
export interface Manager {
  id: number
  name: string
  email: string
  role: 'manager'
  isActive: boolean
  assignedTrucks: string[]
}

export interface CreateManagerDto {
  name: string
  email: string
  password: string
}

// ── Trip ─────────────────────────────────────────────────
export type TripStatus = 'Planned' | 'Active' | 'Completed' | 'Cancelled'

export interface FuelLogSummary {
  id: number
  date: string
  fuel: number
  cost: number
  stationName: string | null
  isSuspicious: boolean
}

export interface Trip {
  id: number
  truckId: number
  truckCode: string
  driverId: number
  driverName: string
  origin: string
  destination: string
  fuelAllocation: number
  suggestedAllocation: number | null
  startDate: string
  endDate: string | null
  status: TripStatus
  notes: string | null
  createdAt: string
  fuelUsed: number
  fuelRemaining: number
  usagePercent: number
  alertLevel: 'OK' | 'Warning' | 'Exceeded'
  alertMessage: string
  fuelLogs: FuelLogSummary[]
}

export interface CreateTripDto {
  truckId: number
  driverId: number
  origin: string
  destination: string
  fuelAllocation: number
  startDate: string
  endDate?: string
  notes?: string
}

export interface TripSuggestion {
  truckId: number
  truckCode: string
  origin: string
  destination: string
  suggestedAllocation: number
  avgFuelUsed: number
  pastTripsCount: number
  minFuelUsed: number
  maxFuelUsed: number
}

// ── FuelLog ─────────────────────────────────────────────────
export interface FuelLog {
  id: number
  truckId: number
  truckCode: string
  driverId: number
  driverName: string
  tripId: number | null
  date: string
  fuel: number
  price: number
  odometer: number
  mileage: number
  adjustedMileage: number | null
  cost: number
  stationName: string | null
  cargoWeight: number | null
  weatherCondition: string | null
  routeType: string | null
  routeDistanceKm: number | null
  detourKm: number | null
  expectedFuel: number | null
  isSuspicious: boolean
  suspicionReason: string | null
  isReviewed: boolean
}
