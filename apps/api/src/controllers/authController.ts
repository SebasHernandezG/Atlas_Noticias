import type { Request,Response } from 'express'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { HttpError } from '../http.js'
import { issueToken } from '../auth.js'
import { expirePlan } from '../models/planRepository.js'
import { createUser,findPublicUser,findUserForLogin } from '../models/userRepository.js'
import { reconcilePaidPlans } from '../services/planService.js'

const email=z.string().trim().toLowerCase().pipe(z.email())
const registerInput=z.object({name:z.string().trim().min(2).max(120),email,password:z.string().min(8).max(100),role:z.enum(['client','advertiser']).default('client')})
const loginInput=z.object({email,password:z.string()})

export async function register(req:Request,res:Response){
  const data=registerInput.parse(req.body)
  const user=await createUser(data.name,data.email,await bcrypt.hash(data.password,12),data.role)
  res.status(201).json({user,token:issueToken({id:Number(user.id),role:user.role})})
}

export async function login(req:Request,res:Response){
  const data=loginInput.parse(req.body)
  const user=await findUserForLogin(data.email)
  if(!user||!await bcrypt.compare(data.password,user.password_hash))throw new HttpError(401,'Correo o contraseña incorrectos')
  await reconcilePaidPlans(Number(user.id))
  await expirePlan(Number(user.id))
  const current=await findPublicUser(Number(user.id))
  res.json({user:current,token:issueToken({id:Number(user.id),role:user.role})})
}

export async function me(req:Request,res:Response){
  await reconcilePaidPlans(req.user!.id)
  await expirePlan(req.user!.id)
  const user=await findPublicUser(req.user!.id)
  if(!user)throw new HttpError(404,'Usuario no encontrado')
  res.json(user)
}
