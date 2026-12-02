import type { Request,Response } from 'express'
import { z } from 'zod'
import Stripe from 'stripe'
import { HttpError } from '../http.js'
import { listPackages,listApprovedAds,createAd,listOwnAds,listReviewAds,reviewAd,findPayableAd,setAdCheckout,confirmAdPayment } from '../models/adRepository.js'

function stripeClient(){if(!process.env.STRIPE_SECRET_KEY)throw new HttpError(503,'Pago en línea no configurado');return new Stripe(process.env.STRIPE_SECRET_KEY)}

export async function packages(_req:Request,res:Response){res.json(await listPackages())}
export async function approved(_req:Request,res:Response){res.json(await listApprovedAds())}
export async function create(req:Request,res:Response){
  const data=z.object({packageId:z.coerce.number().int().positive(),title:z.string().trim().min(8).max(200),content:z.string().trim().min(30),imageUrl:z.string().refine(value=>value.startsWith('/api/uploads/files/')||z.url().safeParse(value).success).optional()}).parse(req.body)
  res.status(201).json(await createAd(req.user!.id,data.packageId,data.title,data.content,data.imageUrl??null))
}
export async function mine(req:Request,res:Response){res.json(await listOwnAds(req.user!.id))}
export async function reviewList(_req:Request,res:Response){res.json(await listReviewAds())}
export async function review(req:Request,res:Response){
  const data=z.object({status:z.enum(['approved','rejected']),reason:z.string().max(500).optional()}).parse(req.body)
  if(data.status==='rejected'&&!data.reason)throw new HttpError(400,'Indica el motivo del rechazo')
  const ad=await reviewAd(String(req.params.id),data.status,data.reason??null)
  if(!ad)throw new HttpError(404,'Pauta pendiente no encontrada')
  res.json(ad)
}
export async function checkout(req:Request,res:Response){
  const ad=await findPayableAd(String(req.params.id),req.user!.id)
  if(!ad)throw new HttpError(404,'Pauta pendiente de pago no encontrada')
  const origin=process.env.WEB_ORIGIN??'http://localhost:5173'
  const session=await stripeClient().checkout.sessions.create({mode:'payment',line_items:[{price_data:{currency:'usd',unit_amount:ad.price_cents,product_data:{name:ad.name}},quantity:1}],success_url:`${origin}/?payment=success&session_id={CHECKOUT_SESSION_ID}`,cancel_url:`${origin}/?payment=cancel`,metadata:{adId:String(ad.id),advertiserId:String(req.user!.id)}})
  await setAdCheckout(ad.id,session.id)
  res.json({url:session.url})
}
export async function confirmPayment(req:Request,res:Response){
  const data=z.object({sessionId:z.string().startsWith('cs_')}).parse(req.body)
  const session=await stripeClient().checkout.sessions.retrieve(data.sessionId)
  const adId=session.metadata?.adId
  const payableAd=adId?await findPayableAd(adId,req.user!.id):null
  if(!payableAd||session.mode!=='payment'||session.payment_status!=='paid'||session.currency!=='usd'||session.amount_total!==payableAd.price_cents||session.metadata?.advertiserId!==String(req.user!.id))throw new HttpError(400,'El pago aún no está confirmado')
  const ad=await confirmAdPayment(payableAd.id,req.user!.id,data.sessionId)
  if(!ad)throw new HttpError(404,'Pauta no encontrada o ya confirmada')
  res.json(ad)
}
