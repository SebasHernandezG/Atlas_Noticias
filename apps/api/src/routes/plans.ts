import { Router } from 'express'
import { requireAuth } from '../auth.js'
import { asyncRoute } from '../http.js'
import { list,checkout,confirm } from '../controllers/planController.js'

const router=Router()
router.get('/',list)
router.post('/checkout',requireAuth,asyncRoute(checkout))
router.post('/confirm',requireAuth,asyncRoute(confirm))
export default router
