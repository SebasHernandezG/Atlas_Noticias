import type { Request,Response,NextFunction } from 'express'
import multer from 'multer'
import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { extname } from 'node:path'
import { put } from '@vercel/blob'
import { HttpError } from '../http.js'

export const uploadDirectory=fileURLToPath(new URL('../../../web/public/uploads/',import.meta.url))
const cloud=Boolean(process.env.VERCEL)
if(!cloud)mkdirSync(uploadDirectory,{recursive:true})
const allowed=new Set(['image/jpeg','image/png','image/webp'])
export const uploadMiddleware=multer({
  storage:cloud?multer.memoryStorage():multer.diskStorage({destination:uploadDirectory,filename:(_req,file,callback)=>callback(null,randomUUID()+extname(file.originalname).toLowerCase())}),
  limits:{fileSize:5*1024*1024},
  fileFilter:(_req,file,callback)=>callback(null,allowed.has(file.mimetype))
}).single('image')

export async function uploadImage(req:Request,res:Response,next:NextFunction){
  if(!req.file)return next(new HttpError(400,'Sube una imagen JPG, PNG o WebP de hasta 5 MB'))
  if(!cloud){res.status(201).json({url:'/api/uploads/files/'+req.file.filename});return}
  try{
    const blob=await put('globalnews/'+randomUUID()+extname(req.file.originalname).toLowerCase(),req.file.buffer,{access:'public',contentType:req.file.mimetype})
    res.status(201).json({url:blob.url})
  }catch(error){next(error)}
}
