import { Router } from 'express'
import { z } from 'zod'
import Stripe from 'stripe'
import { pool } from '../db/index.js'
import { asyncRoute,HttpError } from '../http.js'
import { requireAuth,requireRole } from '../auth.js'
const router=Router()
router.get('/packages',asyncRoute(async(_req,res)=>{const result=await pool.query('SELECT id,kind,name,price_cents AS "priceCents" FROM ad_packages ORDER BY price_cents');res.json(result.rows)}))
router.get('/approved',asyncRoute(async(_req,res)=>{const result=await pool.query("SELECT a.id,a.title,a.content,a.image_url AS \"imageUrl\",p.name AS \"packageName\" FROM advertisements a JOIN ad_packages p ON p.id=a.package_id WHERE a.status='approved' ORDER BY a.created_at DESC LIMIT 12");res.json(result.rows)}))
router.post('/',requireAuth,requireRole('advertiser'),asyncRoute(async(req,res)=>{
  const d=z.object({packageId:z.coerce.number().int().positive(),title:z.string().trim().min(8).max(200),content:z.string().trim().min(30),imageUrl:z.string().refine(value=>value.startsWith('/api/uploads/files/')||z.url().safeParse(value).success).optional()}).parse(req.body)
  const result=await pool.query('INSERT INTO advertisements(advertiser_id,package_id,title,content,image_url) VALUES($1,$2,$3,$4,$5) RETURNING id,status',[req.user!.id,d.packageId,d.title,d.content,d.imageUrl??null])
  res.status(201).json(result.rows[0])
}))
router.get('/mine',requireAuth,requireRole('advertiser'),asyncRoute(async(req,res)=>{const result=await pool.query('SELECT a.id,a.title,a.content,a.image_url AS "imageUrl",a.status,a.rejection_reason AS "rejectionReason",p.name AS "packageName",p.price_cents AS "priceCents" FROM advertisements a JOIN ad_packages p ON p.id=a.package_id WHERE a.advertiser_id=$1 ORDER BY a.created_at DESC',[req.user!.id]);res.json(result.rows)}))
router.get('/review',requireAuth,requireRole('admin'),asyncRoute(async(_req,res)=>{const result=await pool.query('SELECT a.id,a.title,a.content,a.image_url AS "imageUrl",a.status,a.rejection_reason AS "rejectionReason",p.name AS "packageName",u.email AS "advertiserEmail" FROM advertisements a JOIN ad_packages p ON p.id=a.package_id JOIN users u ON u.id=a.advertiser_id WHERE a.status IN ($1,$2,$3) ORDER BY a.created_at DESC',['pending_review','approved','rejected']);res.json(result.rows)}))
router.patch('/:id/review',requireAuth,requireRole('admin'),asyncRoute(async(req,res)=>{
  const d=z.object({status:z.enum(['approved','rejected']),reason:z.string().max(500).optional()}).parse(req.body)
  if(d.status==='rejected'&&!d.reason)throw new HttpError(400,'Indica el motivo del rechazo')
  const result=await pool.query('UPDATE advertisements SET status=$1,rejection_reason=$2 WHERE id=$3 AND status=$4 RETURNING id,status',[d.status,d.reason??null,req.params.id,'pending_review'])
  if(!result.rowCount)throw new HttpError(404,'Pauta pendiente no encontrada')
  res.json(result.rows[0])
}))
router.post('/:id/checkout',requireAuth,requireRole('advertiser'),asyncRoute(async(req,res)=>{
  if(!process.env.STRIPE_SECRET_KEY)throw new HttpError(503,'Pago en línea no configurado: agrega STRIPE_SECRET_KEY de prueba')
  const result=await pool.query('SELECT a.id,a.title,p.name,p.price_cents FROM advertisements a JOIN ad_packages p ON p.id=a.package_id WHERE a.id=$1 AND a.advertiser_id=$2 AND a.status=$3',[req.params.id,req.user!.id,'awaiting_payment'])
  if(!result.rowCount)throw new HttpError(404,'Pauta pendiente de pago no encontrada')
  const ad=result.rows[0]
  const stripe=new Stripe(process.env.STRIPE_SECRET_KEY)
  const origin=process.env.WEB_ORIGIN??'http://localhost:5173'
  const session=await stripe.checkout.sessions.create({mode:'payment',line_items:[{price_data:{currency:'usd',unit_amount:ad.price_cents,product_data:{name:ad.name}},quantity:1}],success_url:`${origin}/?payment=success&session_id={CHECKOUT_SESSION_ID}`,cancel_url:`${origin}/?payment=cancel`,metadata:{adId:String(ad.id),advertiserId:String(req.user!.id)}})
  await pool.query('UPDATE advertisements SET payment_provider=$1,payment_reference=$2 WHERE id=$3',['stripe',session.id,ad.id])
  res.json({url:session.url})
}))
router.post('/confirm-payment',requireAuth,requireRole('advertiser'),asyncRoute(async(req,res)=>{
  if(!process.env.STRIPE_SECRET_KEY)throw new HttpError(503,'Pago en línea no configurado')
  const d=z.object({sessionId:z.string().startsWith('cs_')}).parse(req.body)
  const stripe=new Stripe(process.env.STRIPE_SECRET_KEY)
  const session=await stripe.checkout.sessions.retrieve(d.sessionId)
  if(session.payment_status!=='paid'||session.metadata?.advertiserId!==String(req.user!.id))throw new HttpError(400,'El pago aún no está confirmado')
  const result=await pool.query('UPDATE advertisements SET status=$1 WHERE id=$2 AND advertiser_id=$3 AND payment_reference=$4 AND status=$5 RETURNING id,status',['pending_review',session.metadata.adId,req.user!.id,d.sessionId,'awaiting_payment'])
  if(!result.rowCount)throw new HttpError(404,'Pauta no encontrada o ya confirmada')
  res.json(result.rows[0])
}))
export default router
