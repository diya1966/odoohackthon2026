import express from 'express'
import {
  generateVehicleReport,
  generateDriverReport,
  generateTripReport,
  generateExpenseReport,
  generateFuelReport,
  generateMaintenanceReport,
} from '../controllers/reportsController.js'
import { auth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/roleAuth.js'

const router = express.Router()

router.get('/vehicles', auth, requirePermission('reports'), generateVehicleReport)
router.get('/drivers', auth, requirePermission('reports'), generateDriverReport)
router.get('/trips', auth, requirePermission('reports'), generateTripReport)
router.get('/expenses', auth, requirePermission('reports'), generateExpenseReport)
router.get('/fuel', auth, requirePermission('reports'), generateFuelReport)
router.get('/maintenance', auth, requirePermission('reports'), generateMaintenanceReport)

export default router
