import { Router } from 'express'
import { signup, login, updateConcerns } from '../controllers/authController.js'
import authenticateToken from '../middleware/auth.js'

const router = Router()

router.post('/signup', signup)
router.post('/login', login)

router.put('/concerns', authenticateToken, updateConcerns)

export default router