import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db/index.js'
import { asyncRoute,HttpError } from '../http.js'
import { requireAuth,requireRole } from '../auth.js'
const router=Router()
const input=z.object({name:z.string().trim().min(2).max(100),slug:z.string().regex(/^[a-z0-9-]+$/).max(100)})
router.get('/',asyncRoute(async(_req,res)=>{const result=await pool.query('SELECT * FROM categories ORDER BY name');res.json(result.rows)}))
router.post('/',requireAuth,requireRole('admin'),asyncRoute(async(req,res)=>{const d=input.parse(req.body);const result=await pool.query('INSERT INTO categories(name,slug) VALUES($1,$2) RETURNING *',[d.name,d.slug]);res.status(201).json(result.rows[0])}))
router.put('/:id',requireAuth,requireRole('admin'),asyncRoute(async(req,res)=>{const d=input.parse(req.body);const result=await pool.query('UPDATE categories SET name=$1,slug=$2 WHERE id=$3 RETURNING *',[d.name,d.slug,req.params.id]);if(!result.rowCount)throw new HttpError(404,'Categoría no encontrada');res.json(result.rows[0])}))
router.delete('/:id',requireAuth,requireRole('admin'),asyncRoute(async(req,res)=>{const result=await pool.query('DELETE FROM categories WHERE id=$1 RETURNING id',[req.params.id]);if(!result.rowCount)throw new HttpError(404,'Categoría no encontrada');res.status(204).end()}))
export default router
