import { Router,static as serveStatic } from 'express'
import { requireAuth,requireRole } from '../auth.js'
import { uploadDirectory,uploadMiddleware,uploadImage } from '../controllers/uploadController.js'

const router=Router()
router.use('/files',serveStatic(uploadDirectory,{fallthrough:false}))
router.post('/',requireAuth,requireRole('admin','advertiser'),uploadMiddleware,uploadImage)
export default router
