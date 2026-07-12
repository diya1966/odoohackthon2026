import { z } from 'zod'

export const vehicleStatusEnum = z.enum(['AVAILABLE', 'ON_TRIP', 'IN_SHOP', 'RETIRED'])

export const vehicleSchema = z.object({
  registrationNumber: z.string().min(1, 'Registration number is required'),
  name: z.string().min(1, 'Vehicle name is required'),
  model: z.string().min(1, 'Vehicle model is required'),
  type: z.string().min(1, 'Vehicle type is required'),
  maxLoadCapacity: z.number().positive('Max load capacity must be positive').optional(),
  currentOdometer: z.number().min(0, 'Odometer cannot be negative').default(0),
  acquisitionCost: z.number().positive('Acquisition cost must be positive').optional(),
  purchaseDate: z.string().or(z.date()).optional(),
  status: vehicleStatusEnum.default('AVAILABLE'),
})

export const updateVehicleSchema = vehicleSchema.partial()
