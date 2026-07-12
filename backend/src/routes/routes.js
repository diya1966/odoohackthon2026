import express from 'express'
import {
  getAllRoutes,
  getRouteById,
  createRoute,
  updateRoute,
  deleteRoute,
} from '../controllers/routeController.js'
import { auth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/roleAuth.js'
import { validate } from '../middleware/validate.js'
import { routeSchema } from '../validators/routeValidator.js'

const router = express.Router()

// All route endpoints require 'routes' permission
router.get('/', auth, requirePermission('routes'), getAllRoutes)
router.get('/:id', auth, requirePermission('routes'), getRouteById)
router.post('/', auth, requirePermission('routes'), validate(routeSchema), createRoute)
router.put('/:id', auth, requirePermission('routes'), validate(routeSchema), updateRoute)
router.delete('/:id', auth, requirePermission('routes'), deleteRoute)

export default router
