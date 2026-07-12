import { z } from 'zod'

export const expenseTypeEnum = z.enum(['MAINTENANCE', 'REPAIR', 'TOLL', 'PARKING', 'INSURANCE', 'OTHER'])

export const expenseSchema = z.object({
  vehicleId: z.string().min(1, 'Vehicle is required'),
  expenseType: expenseTypeEnum,
  amount: z.number().positive('Amount must be positive'),
  description: z.string().min(1, 'Description is required'),
  expenseDate: z.string().or(z.date()),
})

export const updateExpenseSchema = expenseSchema.partial()
