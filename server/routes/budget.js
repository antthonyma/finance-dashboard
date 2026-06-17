import { Router } from 'express'
import {
    getBudgetGoals,
    upsertBudgetGoal,
    deleteBudgetGoal
} from '../controllers/budgetController.js'
import authenticateToken from '../middleware/auth.js'

const router = Router()

router.use(authenticateToken)

router.get('/', getBudgetGoals)

router.post('/', upsertBudgetGoal)

router.delete('/:id', deleteBudgetGoal)

export default router