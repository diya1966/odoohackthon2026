import { z } from 'zod'

export const fuelLogSchema = z.object({
  vehicleId: z.string().min(1, 'Vehicle is required'),
  tripId: z.string().optional(),
  fuelLiters: z.number().positive('Fuel liters must be positive'),
  fuelCost: z.number().positive('Fuel cost must be positive'),
  date: z.string().or(z.date()),
  odometer: z.number().min(0, 'Odometer cannot be negative'),
})

export const updateFuelLogSchema = fuelLogSchema.partial()
