import express from 'express'
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  resetPassword,
} from '../controllers/userController.js'
import { auth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/roleAuth.js'

const router = express.Router()

// Only admin can manage users
router.get('/', auth, requirePermission('admin'), getAllUsers)
router.get('/:id', auth, requirePermission('admin'), getUserById)
router.post('/', auth, requirePermission('admin'), createUser)
router.put('/:id', auth, requirePermission('admin'), updateUser)
router.delete('/:id', auth, requirePermission('admin'), deleteUser)
router.post('/:id/reset-password', auth, requirePermission('admin'), resetPassword)

export default router
