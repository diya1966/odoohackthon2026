import express from 'express'
import { 
  getDashboardStats, 
  getRecentTrips, 
  getRecentExpenses, 
  getUpcomingLicenseExpiry, 
  getVehiclesInShop 
} from '../controllers/dashboardController.js'
import { auth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/roleAuth.js'

const router = express.Router()

// Dashboard stats require 'dashboard' permission
router.get('/stats', auth, requirePermission('dashboard'), getDashboardStats)
router.get('/trips', auth, requirePermission('dashboard'), getRecentTrips)
router.get('/expenses', auth, requirePermission('dashboard'), getRecentExpenses)
router.get('/license-expiry', auth, requirePermission('dashboard'), getUpcomingLicenseExpiry)
router.get('/vehicles-in-shop', auth, requirePermission('dashboard'), getVehiclesInShop)

export default router
