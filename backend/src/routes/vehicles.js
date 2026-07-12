import express from 'express'
import {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from '../controllers/vehicleController.js'
import { auth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/roleAuth.js'
import { validate } from '../middleware/validate.js'
import { vehicleSchema } from '../validators/vehicleValidator.js'

const router = express.Router()

// All vehicle routes require 'vehicles' permission
router.get('/', auth, requirePermission('vehicles'), getAllVehicles)
router.get('/:id', auth, requirePermission('vehicles'), getVehicleById)
router.post('/', auth, requirePermission('vehicles'), validate(vehicleSchema), createVehicle)
router.put('/:id', auth, requirePermission('vehicles'), validate(vehicleSchema), updateVehicle)
router.delete('/:id', auth, requirePermission('vehicles'), deleteVehicle)

export default router
