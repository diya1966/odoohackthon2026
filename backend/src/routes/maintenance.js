import express from 'express'
import {
  getAllMaintenance,
  getMaintenanceById,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
} from '../controllers/maintenanceController.js'
import { auth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/roleAuth.js'
import { validate } from '../middleware/validate.js'
import { maintenanceSchema } from '../validators/maintenanceValidator.js'

const router = express.Router()

router.get('/', auth, requirePermission('maintenance'), getAllMaintenance)
router.get('/:id', auth, requirePermission('maintenance'), getMaintenanceById)
router.post('/', auth, requirePermission('maintenance'), validate(maintenanceSchema), createMaintenance)
router.put('/:id', auth, requirePermission('maintenance'), validate(maintenanceSchema), updateMaintenance)
router.delete('/:id', auth, requirePermission('maintenance'), deleteMaintenance)

export default router
