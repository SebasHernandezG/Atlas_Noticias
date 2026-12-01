import { Router } from 'express'
import { asyncRoute,HttpError } from '../http.js'
const router=Router()
const cache=new Map<string,{bytes:Buffer;time:number}>()
router.get('/:z/:x/:y.png',asyncRoute(async(req,res)=>{
  const z=Number(req.params.z),x=Number(req.params.x),y=Number(req.params.y)
  const max=2**z
  if(!Number.isInteger(z)||z<1||z>18||!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=max||y>=max)throw new HttpError(400,'Coordenadas de mapa inválidas')
  const key=`${z}/${x}/${y}`
  const stored=cache.get(key)
  if(stored&&Date.now()-stored.time<3600000){res.type('png').send(stored.bytes);return}
  const response=await fetch(`https://tile.openstreetmap.org/${key}.png`,{headers:{'User-Agent':'GlobalNewsAcademicProject/1.0 (local development)'},signal:AbortSignal.timeout(8000)})
  if(!response.ok)throw new HttpError(502,'Mapa temporalmente no disponible')
  const bytes=Buffer.from(await response.arrayBuffer())
  if(cache.size>100)cache.delete(cache.keys().next().value!)
  cache.set(key,{bytes,time:Date.now()})
  res.setHeader('Cache-Control','public, max-age=3600')
  res.type('png').send(bytes)
}))
export default router
