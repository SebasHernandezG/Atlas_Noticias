import type { ErrorRequestHandler, RequestHandler } from 'express'
import { ZodError } from 'zod'
export class HttpError extends Error { constructor(public status:number,message:string){super(message)} }
export const asyncRoute=(handler:RequestHandler):RequestHandler=>(req,res,next)=>Promise.resolve(handler(req,res,next)).catch(next)
export const errors:ErrorRequestHandler=(error:unknown,_req,res,_next)=>{
  if(error instanceof ZodError){res.status(400).json({error:'Datos inválidos',details:error.issues.map(i=>({field:i.path.join('.'),message:i.message}))});return}
  if(error instanceof HttpError){res.status(error.status).json({error:error.message});return}
  if((error as {status?:number})?.status===400){res.status(400).json({error:'Solicitud inválida'});return}
  const dbCode=(error as {code?:string})?.code
  if(dbCode==='23505'){res.status(409).json({error:'Ya existe un registro con ese valor'});return}
  if(dbCode==='23503'){res.status(400).json({error:'La referencia indicada no existe o está en uso'});return}
  console.error(error);res.status(500).json({error:'Error interno del servidor'})
}
