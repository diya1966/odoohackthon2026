import express from 'express'
import {
  getAllDrivers,
  getDriverById,
  createDriver,
  updateDriver,
  deleteDriver,
} from '../controllers/driverController.js'
import { auth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/roleAuth.js'
import { validate } from '../middleware/validate.js'
import { driverSchema } from '../validators/driverValidator.js'

const router = express.Router()

// All driver routes require 'drivers' permission
router.get('/', auth, requirePermission('drivers'), getAllDrivers)
router.get('/:id', auth, requirePermission('drivers'), getDriverById)
router.post('/', auth, requirePermission('drivers'), validate(driverSchema), createDriver)
router.put('/:id', auth, requirePermission('drivers'), validate(driverSchema), updateDriver)
router.delete('/:id', auth, requirePermission('drivers'), deleteDriver)

export default router
