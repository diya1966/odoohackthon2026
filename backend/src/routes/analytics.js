import express from 'express'
import {
  getAnalytics,
  getDashboardWidgets,
} from '../controllers/analyticsController.js'
import { auth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/roleAuth.js'

const router = express.Router()

router.get('/', auth, requirePermission('reports'), getAnalytics)
router.get('/dashboard-widgets', auth, requirePermission('dashboard'), getDashboardWidgets)

export default router
