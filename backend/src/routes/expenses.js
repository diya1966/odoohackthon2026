import express from 'express'
import {
  getAllExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
  getMonthlySummary,
} from '../controllers/expenseController.js'
import { auth } from '../middleware/auth.js'
import { requirePermission } from '../middleware/roleAuth.js'
import { validate } from '../middleware/validate.js'
import { expenseSchema } from '../validators/expenseValidator.js'

const router = express.Router()

router.get('/', auth, requirePermission('maintenance'), getAllExpenses)
router.get('/summary', auth, requirePermission('maintenance'), getExpenseSummary)
router.get('/monthly', auth, requirePermission('maintenance'), getMonthlySummary)
router.get('/:id', auth, requirePermission('maintenance'), getExpenseById)
router.post('/', auth, requirePermission('maintenance'), validate(expenseSchema), createExpense)
router.put('/:id', auth, requirePermission('maintenance'), validate(expenseSchema), updateExpense)
router.delete('/:id', auth, requirePermission('maintenance'), deleteExpense)

export default router
