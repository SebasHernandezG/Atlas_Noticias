import type { Request,Response } from 'express'
import { z } from 'zod'
import { plans,startPlanCheckout,confirmPlanCheckout } from '../services/planService.js'

export function list(_req:Request,res:Response){res.json(plans)}
export async function checkout(req:Request,res:Response){const data=z.object({plan:z.enum(['premium','business'])}).parse(req.body);res.json({url:await startPlanCheckout(req.user!.id,data.plan)})}
export async function confirm(req:Request,res:Response){const data=z.object({sessionId:z.string().startsWith('cs_')}).parse(req.body);res.json(await confirmPlanCheckout(req.user!.id,data.sessionId))}
