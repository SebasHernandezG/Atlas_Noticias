import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { pool } from '../db/index.js'
import { asyncRoute, HttpError } from '../http.js'
import { issueToken,requireAuth } from '../auth.js'
const router=Router()
const register=z.object({name:z.string().trim().min(2).max(120),email:z.email().toLowerCase(),password:z.string().min(8).max(100),role:z.enum(['client','advertiser']).default('client'),plan:z.enum(['reader','premium','business']).default('reader')})
router.post('/register',asyncRoute(async(req,res)=>{
  const data=register.parse(req.body)
  const hash=await bcrypt.hash(data.password,12)
  const result=await pool.query('INSERT INTO users(name,email,password_hash,role,plan) VALUES($1,$2,$3,$4,$5) RETURNING id,name,email,role,plan',[data.name,data.email,hash,data.role,data.plan])
  const user=result.rows[0];res.status(201).json({user,token:issueToken({id:Number(user.id),role:user.role})})
}))
router.post('/login',asyncRoute(async(req,res)=>{
  const data=z.object({email:z.email().toLowerCase(),password:z.string()}).parse(req.body)
  const result=await pool.query('SELECT id,name,email,password_hash,role,plan FROM users WHERE email=$1',[data.email])
  const user=result.rows[0]
  if(!user||!await bcrypt.compare(data.password,user.password_hash))throw new HttpError(401,'Correo o contraseña incorrectos')
  const {password_hash:_hash,...safe}=user
  res.json({user:safe,token:issueToken({id:Number(user.id),role:user.role})})
}))
router.get('/me',requireAuth,asyncRoute(async(req,res)=>{
  const result=await pool.query('SELECT id,name,email,role,plan FROM users WHERE id=$1',[req.user!.id])
  if(!result.rowCount)throw new HttpError(404,'Usuario no encontrado')
  res.json(result.rows[0])
}))
export default router
