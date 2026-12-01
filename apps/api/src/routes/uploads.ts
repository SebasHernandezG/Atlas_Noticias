import { Router,static as serveStatic } from 'express'
import multer from 'multer'
import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { extname } from 'node:path'
import { put } from '@vercel/blob'
import { requireAuth,requireRole } from '../auth.js'
import { HttpError } from '../http.js'
const directory=fileURLToPath(new URL('../../../web/public/uploads/',import.meta.url))
const cloud=Boolean(process.env.VERCEL)
if(!cloud)mkdirSync(directory,{recursive:true})
const allowed=new Set(['image/jpeg','image/png','image/webp'])
const upload=multer({
  storage:cloud?multer.memoryStorage():multer.diskStorage({destination:directory,filename:(_req,file,callback)=>callback(null,randomUUID()+extname(file.originalname).toLowerCase())}),
  limits:{fileSize:5*1024*1024},
  fileFilter:(_req,file,callback)=>callback(null,allowed.has(file.mimetype))
})
const router=Router()
router.use('/files',serveStatic(directory,{fallthrough:false}))
router.post('/',requireAuth,requireRole('admin','advertiser'),upload.single('image'),async(req,res,next)=>{
  if(!req.file)return next(new HttpError(400,'Sube una imagen JPG, PNG o WebP de hasta 5 MB'))
  if(!cloud){res.status(201).json({url:'/api/uploads/files/'+req.file.filename});return}
  try{
    const blob=await put('globalnews/'+randomUUID()+extname(req.file.originalname).toLowerCase(),req.file.buffer,{access:'public',contentType:req.file.mimetype})
    res.status(201).json({url:blob.url})
  }catch(error){next(error)}
})
export default router
