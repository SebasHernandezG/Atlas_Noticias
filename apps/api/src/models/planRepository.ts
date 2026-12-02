import { pool } from '../db/index.js'
import { HttpError } from '../http.js'

export type PaidPlan = 'premium' | 'business'

export async function recordCheckout(userId:number,plan:PaidPlan,priceCents:number,sessionId:string){
  await pool.query('INSERT INTO plan_purchases(user_id,plan,price_cents,stripe_session_id) VALUES($1,$2,$3,$4)',[userId,plan,priceCents,sessionId])
}

export async function activatePaidPlan(userId:number,sessionId:string,plan:PaidPlan,priceCents:number){
  const client=await pool.connect()
  try{
    await client.query('BEGIN')
    const purchase=await client.query<{status:string}>('SELECT status FROM plan_purchases WHERE user_id=$1 AND stripe_session_id=$2 AND plan=$3 AND price_cents=$4 FOR UPDATE',[userId,sessionId,plan,priceCents])
    if(!purchase.rowCount)throw new HttpError(404,'Pago de plan no encontrado')
    if(purchase.rows[0]?.status==='pending'){
      await client.query("UPDATE plan_purchases SET status='paid',paid_at=now() WHERE user_id=$1 AND stripe_session_id=$2",[userId,sessionId])
      await client.query("UPDATE users SET plan=$1::varchar(20),plan_expires_at=(CASE WHEN plan=$1::varchar(20) THEN GREATEST(COALESCE(plan_expires_at,now()),now()) ELSE now() END)+interval '30 days' WHERE id=$2 AND role<>'admin'",[plan,userId])
    }
    const result=await client.query<{plan:string;planExpiresAt:string}>('SELECT plan,plan_expires_at AS "planExpiresAt" FROM users WHERE id=$1',[userId])
    await client.query('COMMIT')
    return result.rows[0]
  }catch(error){await client.query('ROLLBACK');throw error}finally{client.release()}
}

export async function expirePlan(userId:number){
  await pool.query("UPDATE users SET plan='reader',plan_expires_at=NULL WHERE id=$1 AND role<>'admin' AND plan<>'reader' AND (plan_expires_at<=now() OR plan_expires_at IS NULL)",[userId])
}

export async function assertPlanPurchaseAllowed(userId:number,plan:PaidPlan){
  await expirePlan(userId)
  const result=await pool.query<{plan:string}>('SELECT plan FROM users WHERE id=$1',[userId])
  if(!result.rowCount)throw new HttpError(404,'Usuario no encontrado')
  if(result.rows[0]?.plan!=='reader'&&result.rows[0]?.plan!==plan)throw new HttpError(409,'Espera a que termine tu plan actual para cambiar de nivel')
}

export async function pendingPlanSessions(userId:number){
  const result=await pool.query<{stripeSessionId:string}>("SELECT stripe_session_id AS \"stripeSessionId\" FROM plan_purchases WHERE user_id=$1 AND status='pending' AND created_at>now()-interval '2 days' ORDER BY created_at DESC LIMIT 5",[userId])
  return result.rows.map(row=>row.stripeSessionId)
}
