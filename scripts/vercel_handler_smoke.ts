import { createServer } from 'node:http'
import { once } from 'node:events'

async function main(){
  process.env.VERCEL='1'
  const { default:handler }=await import('../api/index.js')
  const server=createServer(handler)
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const address=server.address()
  if(!address||typeof address==='string')throw new Error('Sin puerto')
  const base=`http://127.0.0.1:${address.port}/api/index?original=`
  try{
    const health=await fetch(base+'health').then(response=>response.json()) as {status:string}
    const culture=await fetch(base+'news&category=cultura').then(response=>response.json()) as {categoryName:string}[]
    if(health.status!=='ok'||!culture.length||culture.some(item=>item.categoryName!=='Cultura'))throw new Error('La función no enruta la API correctamente')
    console.log('OK: función Vercel, salud de PostgreSQL y filtro Cultura')
  }finally{
    server.closeAllConnections()
    await new Promise<void>(resolve=>server.close(()=>resolve()))
    const {pool}=await import('../apps/api/src/db/index.js')
    await pool.end()
  }
}
main().then(()=>process.exit(0)).catch(error=>{console.error(error);process.exit(1)})
