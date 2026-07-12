import { z } from 'zod'

export const driverStatusEnum = z.enum(['AVAILABLE', 'ON_TRIP', 'OFF_DUTY', 'SUSPENDED'])

export const driverSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  licenseNumber: z.string().min(1, 'License number is required'),
  licenseCategory: z.string().optional(),
  licenseExpiry: z.string().or(z.date()),
  phone: z.string().min(10, 'Phone number must be at least 10 characters'),
  email: z.string().email('Invalid email address'),
  safetyScore: z.number().min(0).max(100).default(100),
  status: driverStatusEnum.default('AVAILABLE'),
})

export const updateDriverSchema = driverSchema.partial()
