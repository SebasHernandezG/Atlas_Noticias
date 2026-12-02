import type { Request,Response } from 'express'
import { z } from 'zod'
import { HttpError } from '../http.js'
import { listCategories,createCategory,updateCategory,deleteCategory } from '../models/categoryRepository.js'

const input=z.object({name:z.string().trim().min(2).max(100),slug:z.string().regex(/^[a-z0-9-]+$/).max(100)})
export async function list(_req:Request,res:Response){res.json(await listCategories())}
export async function create(req:Request,res:Response){const data=input.parse(req.body);res.status(201).json(await createCategory(data.name,data.slug))}
export async function update(req:Request,res:Response){const data=input.parse(req.body);const category=await updateCategory(String(req.params.id),data.name,data.slug);if(!category)throw new HttpError(404,'Categoría no encontrada');res.json(category)}
export async function remove(req:Request,res:Response){if(!await deleteCategory(String(req.params.id)))throw new HttpError(404,'Categoría no encontrada');res.status(204).end()}
