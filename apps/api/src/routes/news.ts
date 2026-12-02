import { Router } from 'express'
import { requireAuth,requireRole } from '../auth.js'
import { asyncRoute } from '../http.js'
import { list,show,create,update,remove } from '../controllers/newsController.js'

const router=Router()
router.get('/',asyncRoute(list))
router.get('/:id',asyncRoute(show))
router.post('/',requireAuth,requireRole('admin'),asyncRoute(create))
router.put('/:id',requireAuth,requireRole('admin'),asyncRoute(update))
router.delete('/:id',requireAuth,requireRole('admin'),asyncRoute(remove))
export default router
