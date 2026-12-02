import { Router } from 'express'
import { asyncRoute } from '../http.js'
import { show } from '../controllers/widgetController.js'
const router=Router()
router.get('/',asyncRoute(show))
export default router
