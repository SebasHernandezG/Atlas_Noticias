import { Router } from 'express'
import { requireAuth } from '../auth.js'
import { asyncRoute } from '../http.js'
import { register,login,me } from '../controllers/authController.js'

const router=Router()
router.post('/register',asyncRoute(register))
router.post('/login',asyncRoute(login))
router.get('/me',requireAuth,asyncRoute(me))
export default router
