import { z } from 'zod'

export const routeSchema = z.object({
  name: z.string().min(1, 'Route name is required'),
  origin: z.string().min(1, 'Origin is required'),
  destination: z.string().min(1, 'Destination is required'),
  distance: z.number().positive('Distance must be positive'),
  duration: z.number().optional(),
  status: z.string().default('active'),
})
