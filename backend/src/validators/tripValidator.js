import { z } from 'zod'

export const tripStatusEnum = z.enum(['DRAFT', 'DISPATCHED', 'COMPLETED', 'CANCELLED'])

export const tripSchema = z.object({
  tripNumber: z.string().min(1, 'Trip number is required'),
  source: z.string().min(1, 'Source is required'),
  destination: z.string().min(1, 'Destination is required'),
  vehicleId: z.string().min(1, 'Vehicle is required'),
  driverId: z.string().min(1, 'Driver is required'),
  cargoWeight: z.number().positive('Cargo weight must be positive').optional(),
  plannedDistance: z.number().positive('Planned distance must be positive'),
  revenue: z.number().positive('Revenue must be positive').optional(),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()).optional(),
  fuelUsed: z.number().positive('Fuel used must be positive').optional(),
  finalOdometer: z.number().min(0, 'Odometer cannot be negative').optional(),
  status: tripStatusEnum.default('DRAFT'),
})

export const updateTripSchema = tripSchema.partial()
