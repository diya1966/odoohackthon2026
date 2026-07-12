import { z } from 'zod'

export const maintenanceStatusEnum = z.enum(['OPEN', 'COMPLETED'])

export const maintenanceSchema = z.object({
  vehicleId: z.string().min(1, 'Vehicle is required'),
  issue: z.string().min(1, 'Issue is required'),
  description: z.string().min(1, 'Description is required'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  cost: z.number().positive('Cost must be positive').optional(),
  scheduledDate: z.string().or(z.date()),
  completedDate: z.string().or(z.date()).optional(),
  status: maintenanceStatusEnum.default('OPEN'),
})

export const updateMaintenanceSchema = maintenanceSchema.partial()
