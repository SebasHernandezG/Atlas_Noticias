import type { Request,Response } from 'express'
import { z } from 'zod'
import jwt from 'jsonwebtoken'
import { HttpError } from '../http.js'
import { newsInput,listNews,findPublishedNews,createNews,updateNews,deleteNews } from '../models/newsRepository.js'

export async function list(req:Request,res:Response){
  const query=z.object({q:z.string().max(200).optional(),category:z.string().max(100).optional(),all:z.enum(['true']).optional(),limit:z.coerce.number().int().min(1).max(100).default(30)}).parse(req.query)
  const admin=query.all==='true'
  if(admin){const token=req.headers.authorization?.replace(/^Bearer /i,'');if(!token)throw new HttpError(401,'Debes iniciar sesión');try{const payload=jwt.verify(token,process.env.JWT_SECRET!) as {role:string};if(payload.role!=='admin')throw new Error()}catch{throw new HttpError(403,'Solo un administrador puede ver borradores')}}
  res.json(await listNews(admin,query.category??null,query.q??null,query.limit))
}
export async function show(req:Request,res:Response){const news=await findPublishedNews(String(req.params.id));if(!news)throw new HttpError(404,'Noticia no encontrada');res.json(news)}
export async function create(req:Request,res:Response){const id=await createNews(newsInput.parse(req.body),req.user!.id);res.status(201).json({id})}
export async function update(req:Request,res:Response){const id=await updateNews(String(req.params.id),newsInput.parse(req.body));if(!id)throw new HttpError(404,'Noticia no encontrada');res.json({id})}
export async function remove(req:Request,res:Response){if(!await deleteNews(String(req.params.id)))throw new HttpError(404,'Noticia no encontrada');res.status(204).end()}
