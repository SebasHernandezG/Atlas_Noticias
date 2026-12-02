import { pool } from '../db/index.js'

export async function listCategories(){return (await pool.query('SELECT * FROM categories ORDER BY name')).rows}
export async function createCategory(name:string,slug:string){return (await pool.query('INSERT INTO categories(name,slug) VALUES($1,$2) RETURNING *',[name,slug])).rows[0]}
export async function updateCategory(id:string,name:string,slug:string){return (await pool.query('UPDATE categories SET name=$1,slug=$2 WHERE id=$3 RETURNING *',[name,slug,id])).rows[0]}
export async function deleteCategory(id:string){return (await pool.query('DELETE FROM categories WHERE id=$1 RETURNING id',[id])).rowCount}
