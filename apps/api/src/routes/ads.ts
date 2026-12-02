import { Router } from 'express'
import { requireAuth,requireRole } from '../auth.js'
import { asyncRoute } from '../http.js'
import { packages,approved,create,mine,reviewList,review,checkout,confirmPayment } from '../controllers/adController.js'

const router=Router()
router.get('/packages',asyncRoute(packages))
router.get('/approved',asyncRoute(approved))
router.post('/',requireAuth,requireRole('advertiser'),asyncRoute(create))
router.get('/mine',requireAuth,requireRole('advertiser'),asyncRoute(mine))
router.get('/review',requireAuth,requireRole('admin'),asyncRoute(reviewList))
router.patch('/:id/review',requireAuth,requireRole('admin'),asyncRoute(review))
router.post('/:id/checkout',requireAuth,requireRole('advertiser'),asyncRoute(checkout))
router.post('/confirm-payment',requireAuth,requireRole('advertiser'),asyncRoute(confirmPayment))
export default router
