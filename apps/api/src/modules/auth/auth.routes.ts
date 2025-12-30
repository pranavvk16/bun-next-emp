import { Router } from 'express'
import { authController } from './auth.controller'
import { authGuard } from '../../core/auth.guard'

const router: Router = Router()

// Public routes
router.post('/login', authController.login)

// Protected routes
router.get('/me', authGuard, authController.me)

export const authRoutes: Router = router
