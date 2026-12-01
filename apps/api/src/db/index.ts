import { Pool } from 'pg'
import { readFile } from 'node:fs/promises'
import dotenv from 'dotenv'
dotenv.config({ path: new URL('../../../../.env', import.meta.url) })
export const pool = new Pool({ connectionString: process.env.DATABASE_URL })
export async function migrate() {
  const sql = await readFile(new URL('../../src/db/schema.sql', import.meta.url), 'utf8')
  await pool.query(sql)
}
