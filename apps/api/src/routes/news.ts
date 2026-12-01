import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db/index.js'
import { asyncRoute,HttpError } from '../http.js'
import { requireAuth,requireRole } from '../auth.js'
const router=Router()
const input=z.object({
  title:z.string().trim().min(8).max(250),slug:z.string().regex(/^[a-z0-9-]+$/).max(280),
  summary:z.string().trim().min(20),content:z.string().trim().min(30),imageUrl:z.string().refine(value=>value.startsWith('/images/')||value.startsWith('/api/uploads/files/')||z.url().safeParse(value).success,'URL de imagen inválida'),
  categoryId:z.coerce.number().int().positive(),keywords:z.array(z.string().trim().min(1)).max(20),
  locationName:z.string().trim().min(2).max(160),latitude:z.coerce.number().min(-90).max(90),
  longitude:z.coerce.number().min(-180).max(180),status:z.enum(['draft','published']).default('draft'),
  sourceName:z.string().trim().max(160).default(''),sourceUrl:z.union([z.url(),z.literal('')]).default(''),
  imageCredit:z.string().trim().max(200).default(''),imageCreditUrl:z.union([z.url(),z.literal('')]).default('')
}).superRefine((value,ctx)=>{if(value.status==='published'&&(!value.sourceName||!value.sourceUrl))ctx.addIssue({code:'custom',message:'Una noticia publicada necesita fuente y enlace verificables',path:['sourceUrl']})})
const fields='n.id,n.title,n.slug,n.summary,n.content,n.image_url AS "imageUrl",n.source_name AS "sourceName",n.source_url AS "sourceUrl",n.image_credit AS "imageCredit",n.image_credit_url AS "imageCreditUrl",n.category_id AS "categoryId",c.name AS "categoryName",n.keywords,n.location_name AS "locationName",n.latitude,n.longitude,n.status,n.created_at AS "createdAt",n.updated_at AS "updatedAt"'
router.get('/',asyncRoute(async(req,res)=>{
  const query=z.object({q:z.string().max(200).optional(),category:z.string().max(100).optional(),all:z.enum(['true']).optional(),limit:z.coerce.number().int().min(1).max(100).default(30)}).parse(req.query)
  const admin=query.all==='true'
  if(admin){const token=req.headers.authorization?.replace(/^Bearer /i,'');if(!token)throw new HttpError(401,'Debes iniciar sesión');const jwt=await import('jsonwebtoken');try{const payload=jwt.default.verify(token,process.env.JWT_SECRET!) as {role:string};if(payload.role!=='admin')throw new Error()}catch{throw new HttpError(403,'Solo un administrador puede ver borradores')}}
  const result=await pool.query(`SELECT ${fields} FROM news n JOIN categories c ON c.id=n.category_id WHERE ($1::boolean OR n.status='published') AND ($2::text IS NULL OR c.slug=$2) AND ($3::text IS NULL OR n.title ILIKE '%'||$3||'%' OR n.summary ILIKE '%'||$3||'%' OR n.content ILIKE '%'||$3||'%' OR array_to_string(n.keywords,' ') ILIKE '%'||$3||'%') ORDER BY n.created_at DESC LIMIT $4`,[admin,query.category??null,query.q??null,query.limit])
  res.json(result.rows)
}))
router.get('/:id',asyncRoute(async(req,res)=>{
  const result=await pool.query(`SELECT ${fields} FROM news n JOIN categories c ON c.id=n.category_id WHERE (n.id::text=$1 OR n.slug=$1) AND n.status='published'`,[req.params.id])
  if(!result.rowCount)throw new HttpError(404,'Noticia no encontrada')
  res.json(result.rows[0])
}))
router.post('/',requireAuth,requireRole('admin'),asyncRoute(async(req,res)=>{
  const d=input.parse(req.body)
  const result=await pool.query(`INSERT INTO news(title,slug,summary,content,image_url,category_id,keywords,location_name,latitude,longitude,status,author_id,source_name,source_url,image_credit,image_credit_url) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING id`,[d.title,d.slug,d.summary,d.content,d.imageUrl,d.categoryId,d.keywords,d.locationName,d.latitude,d.longitude,d.status,req.user!.id,d.sourceName||null,d.sourceUrl||null,d.imageCredit||null,d.imageCreditUrl||null])
  res.status(201).json({id:result.rows[0].id})
}))
router.put('/:id',requireAuth,requireRole('admin'),asyncRoute(async(req,res)=>{
  const d=input.parse(req.body)
  const result=await pool.query(`UPDATE news SET title=$1,slug=$2,summary=$3,content=$4,image_url=$5,category_id=$6,keywords=$7,location_name=$8,latitude=$9,longitude=$10,status=$11,source_name=$12,source_url=$13,image_credit=$14,image_credit_url=$15,updated_at=now() WHERE id=$16 RETURNING id`,[d.title,d.slug,d.summary,d.content,d.imageUrl,d.categoryId,d.keywords,d.locationName,d.latitude,d.longitude,d.status,d.sourceName||null,d.sourceUrl||null,d.imageCredit||null,d.imageCreditUrl||null,req.params.id])
  if(!result.rowCount)throw new HttpError(404,'Noticia no encontrada')
  res.json({id:result.rows[0].id})
}))
router.delete('/:id',requireAuth,requireRole('admin'),asyncRoute(async(req,res)=>{const result=await pool.query('DELETE FROM news WHERE id=$1 RETURNING id',[req.params.id]);if(!result.rowCount)throw new HttpError(404,'Noticia no encontrada');res.status(204).end()}))
export default router
