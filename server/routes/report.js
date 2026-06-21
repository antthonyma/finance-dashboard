import { Router } from 'express'
import { generateReport } from '../controllers/reportController.js'
import authenticateToken from '../middleware/auth.js'

const router = Router()

router.use(authenticateToken)

router.post('/', generateReport)

export default router