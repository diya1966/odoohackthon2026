import express from 'express'
import {
  getAllTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
} from '../controllers/tripController.js'
import { auth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/roleAuth.js'
import { validate } from '../middleware/validate.js'
import { tripSchema } from '../validators/tripValidator.js'

const router = express.Router()

// All trip routes require 'routes' permission
router.get('/', auth, requirePermission('routes'), getAllTrips)
router.get('/:id', auth, requirePermission('routes'), getTripById)
router.post('/', auth, requirePermission('routes'), validate(tripSchema), createTrip)
router.put('/:id', auth, requirePermission('routes'), validate(tripSchema), updateTrip)
router.delete('/:id', auth, requirePermission('routes'), deleteTrip)

export default router
