import { pool } from '../db/index.js'
import type { Role } from '../auth.js'

export type UserRecord={id:string;name:string;email:string;password_hash:string;role:Role;plan:string;planExpiresAt:string|null}

export async function createUser(name:string,email:string,passwordHash:string,role:'client'|'advertiser'){
  const result=await pool.query<Omit<UserRecord,'password_hash'>>('INSERT INTO users(name,email,password_hash,role,plan) VALUES($1,$2,$3,$4,\'reader\') RETURNING id,name,email,role,plan,plan_expires_at AS "planExpiresAt"',[name,email,passwordHash,role])
  return result.rows[0]!
}

export async function findUserForLogin(email:string){
  const result=await pool.query<UserRecord>('SELECT id,name,email,password_hash,role,plan,plan_expires_at AS "planExpiresAt" FROM users WHERE email=$1',[email])
  return result.rows[0]
}

export async function findPublicUser(id:number){
  const result=await pool.query<Omit<UserRecord,'password_hash'>>('SELECT id,name,email,role,plan,plan_expires_at AS "planExpiresAt" FROM users WHERE id=$1',[id])
  return result.rows[0]
}
