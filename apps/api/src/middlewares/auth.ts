import type { RequestHandler } from 'express'
import jwt from 'jsonwebtoken'
import { HttpError } from '../http.js'

export type Role='client'|'advertiser'|'admin'
export type Identity={id:number;role:Role}
declare global { namespace Express { interface Request { user?:Identity } } }
function secret(){const value=process.env.JWT_SECRET;if(!value)throw new Error('JWT_SECRET requerido');return value}
export function issueToken(user:Identity){return jwt.sign(user,secret(),{expiresIn:'8h'})}
export const requireAuth:RequestHandler=(req,_res,next)=>{
  const token=req.headers.authorization?.replace(/^Bearer /i,'')
  if(!token)return next(new HttpError(401,'Debes iniciar sesión'))
  try{const payload=jwt.verify(token,secret()) as Identity;req.user={id:Number(payload.id),role:payload.role};next()}catch{next(new HttpError(401,'Sesión inválida o vencida'))}
}
export function requireRole(...roles:Role[]):RequestHandler{return(req,_res,next)=>roles.includes(req.user?.role as Role)?next():next(new HttpError(403,'No tienes permiso para esta operación'))}
