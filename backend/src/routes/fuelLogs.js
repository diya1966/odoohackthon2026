import express from 'express'
import {
  getAllFuelLogs,
  getFuelLogById,
  createFuelLog,
  updateFuelLog,
  deleteFuelLog,
  getFuelStats,
} from '../controllers/fuelLogController.js'
import { auth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/roleAuth.js'
import { validate } from '../middleware/validate.js'
import { fuelLogSchema } from '../validators/fuelLogValidator.js'

const router = express.Router()

router.get('/', auth, requirePermission('maintenance'), getAllFuelLogs)
router.get('/stats', auth, requirePermission('maintenance'), getFuelStats)
router.get('/:id', auth, requirePermission('maintenance'), getFuelLogById)
router.post('/', auth, requirePermission('maintenance'), validate(fuelLogSchema), createFuelLog)
router.put('/:id', auth, requirePermission('maintenance'), validate(fuelLogSchema), updateFuelLog)
router.delete('/:id', auth, requirePermission('maintenance'), deleteFuelLog)

export default router
