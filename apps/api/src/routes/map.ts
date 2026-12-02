import { Router } from 'express'
import { asyncRoute } from '../http.js'
import { tile } from '../controllers/mapController.js'
const router=Router()
router.get('/:z/:x/:y.png',asyncRoute(tile))
export default router
