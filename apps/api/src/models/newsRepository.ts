import { z } from 'zod'
import { pool } from '../db/index.js'

export const newsInput=z.object({
  title:z.string().trim().min(8).max(250),slug:z.string().regex(/^[a-z0-9-]+$/).max(280),
  summary:z.string().trim().min(20),content:z.string().trim().min(30),imageUrl:z.string().refine(value=>value.startsWith('/images/')||value.startsWith('/api/uploads/files/')||z.url().safeParse(value).success,'URL de imagen inválida'),
  categoryId:z.coerce.number().int().positive(),keywords:z.array(z.string().trim().min(1)).max(20),
  locationName:z.string().trim().min(2).max(160),latitude:z.coerce.number().min(-90).max(90),longitude:z.coerce.number().min(-180).max(180),
  status:z.enum(['draft','published']).default('draft'),sourceName:z.string().trim().max(160).default(''),sourceUrl:z.union([z.url(),z.literal('')]).default(''),
  imageCredit:z.string().trim().max(200).default(''),imageCreditUrl:z.union([z.url(),z.literal('')]).default('')
}).superRefine((value,ctx)=>{if(value.status==='published'&&(!value.sourceName||!value.sourceUrl))ctx.addIssue({code:'custom',message:'Una noticia publicada necesita fuente y enlace verificables',path:['sourceUrl']})})
export type NewsInput=z.infer<typeof newsInput>

const fields='n.id,n.title,n.slug,n.summary,n.content,n.image_url AS "imageUrl",n.source_name AS "sourceName",n.source_url AS "sourceUrl",n.image_credit AS "imageCredit",n.image_credit_url AS "imageCreditUrl",n.category_id AS "categoryId",c.name AS "categoryName",n.keywords,n.location_name AS "locationName",n.latitude,n.longitude,n.status,n.created_at AS "createdAt",n.updated_at AS "updatedAt"'

export async function listNews(all:boolean,category:string|null,query:string|null,limit:number){
  const result=await pool.query(`SELECT ${fields} FROM news n JOIN categories c ON c.id=n.category_id WHERE ($1::boolean OR n.status='published') AND ($2::text IS NULL OR c.slug=$2) AND ($3::text IS NULL OR n.title ILIKE '%'||$3||'%' OR n.summary ILIKE '%'||$3||'%' OR n.content ILIKE '%'||$3||'%' OR array_to_string(n.keywords,' ') ILIKE '%'||$3||'%') ORDER BY n.created_at DESC LIMIT $4`,[all,category,query,limit])
  return result.rows
}
export async function findPublishedNews(id:string){return (await pool.query(`SELECT ${fields} FROM news n JOIN categories c ON c.id=n.category_id WHERE (n.id::text=$1 OR n.slug=$1) AND n.status='published'`,[id])).rows[0]}
export async function createNews(data:NewsInput,authorId:number){
  const result=await pool.query('INSERT INTO news(title,slug,summary,content,image_url,category_id,keywords,location_name,latitude,longitude,status,author_id,source_name,source_url,image_credit,image_credit_url) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING id',[data.title,data.slug,data.summary,data.content,data.imageUrl,data.categoryId,data.keywords,data.locationName,data.latitude,data.longitude,data.status,authorId,data.sourceName||null,data.sourceUrl||null,data.imageCredit||null,data.imageCreditUrl||null])
  return result.rows[0]?.id
}
export async function updateNews(id:string,data:NewsInput){
  const result=await pool.query('UPDATE news SET title=$1,slug=$2,summary=$3,content=$4,image_url=$5,category_id=$6,keywords=$7,location_name=$8,latitude=$9,longitude=$10,status=$11,source_name=$12,source_url=$13,image_credit=$14,image_credit_url=$15,updated_at=now() WHERE id=$16 RETURNING id',[data.title,data.slug,data.summary,data.content,data.imageUrl,data.categoryId,data.keywords,data.locationName,data.latitude,data.longitude,data.status,data.sourceName||null,data.sourceUrl||null,data.imageCredit||null,data.imageCreditUrl||null,id])
  return result.rows[0]?.id
}
export async function deleteNews(id:string){return (await pool.query('DELETE FROM news WHERE id=$1 RETURNING id',[id])).rowCount}
