import Stripe from 'stripe'
import { HttpError } from '../http.js'
import { activatePaidPlan,assertPlanPurchaseAllowed,pendingPlanSessions,recordCheckout,type PaidPlan } from '../models/planRepository.js'

export const plans=[
  {id:'reader',name:'Lector',priceCents:0,days:null},
  {id:'premium',name:'Premium',priceCents:499,days:30},
  {id:'business',name:'Empresa',priceCents:999,days:30}
] as const

function stripeClient(){
  if(!process.env.STRIPE_SECRET_KEY)throw new HttpError(503,'Pago en línea no configurado')
  return new Stripe(process.env.STRIPE_SECRET_KEY)
}

export async function startPlanCheckout(userId:number,plan:PaidPlan){
  const selected=plans.find(item=>item.id===plan)
  if(!selected||selected.priceCents===0)throw new HttpError(400,'Plan de pago inválido')
  await assertPlanPurchaseAllowed(userId,plan)
  const origin=process.env.WEB_ORIGIN??'http://localhost:5173'
  const session=await stripeClient().checkout.sessions.create({
    mode:'payment',
    client_reference_id:String(userId),
    line_items:[{price_data:{currency:'usd',unit_amount:selected.priceCents,product_data:{name:`GlobalNews ${selected.name} · 30 días`}},quantity:1}],
    success_url:`${origin}/?subscription=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url:`${origin}/?subscription=cancel`,
    metadata:{userId:String(userId),plan}
  })
  await recordCheckout(userId,plan,selected.priceCents,session.id)
  if(!session.url)throw new HttpError(502,'Stripe no devolvió la página de pago')
  return session.url
}

export async function confirmPlanCheckout(userId:number,sessionId:string){
  const session=await stripeClient().checkout.sessions.retrieve(sessionId)
  const plan=session.metadata?.plan
  const selected=plans.find(item=>item.id===plan&&item.priceCents>0)
  if(!selected||session.mode!=='payment'||session.payment_status!=='paid'||session.currency!=='usd'||session.amount_total!==selected.priceCents||session.client_reference_id!==String(userId)||session.metadata?.userId!==String(userId))throw new HttpError(400,'El pago del plan no está confirmado')
  return activatePaidPlan(userId,session.id,selected.id as PaidPlan,selected.priceCents)
}

export async function reconcilePaidPlans(userId:number){
  if(!process.env.STRIPE_SECRET_KEY)return
  for(const sessionId of await pendingPlanSessions(userId)){
    try{await confirmPlanCheckout(userId,sessionId)}catch(error){
      if(!(error instanceof HttpError&&error.status===400))console.error('No se pudo conciliar un pago de plan',error)
    }
  }
}
