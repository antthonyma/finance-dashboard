import { Router } from 'express'
import { importCSV } from '../controllers/importController.js'
import authenticateToken from '../middleware/auth.js'

const router = Router()

router.use(authenticateToken)

router.post('/', importCSV)

export default router