import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { pool,migrate } from './db/index.js'
import { asyncRoute } from './http.js'
import { errors } from './middlewares/errors.js'
import auth from './routes/auth.js'
import categories from './routes/categories.js'
import news from './routes/news.js'
import ads from './routes/ads.js'
import widgets from './routes/widgets.js'
import uploads from './routes/uploads.js'
import map from './routes/map.js'
import plans from './routes/plans.js'
const app=express()
app.use(helmet())
app.use(cors({origin:process.env.WEB_ORIGIN??'http://localhost:5173'}))
app.use(express.json({limit:'1mb'}))
app.get('/api/health',asyncRoute(async(_req,res)=>{await pool.query('SELECT 1');res.json({status:'ok',database:'connected'})}))
app.use('/api/auth',auth)
app.use('/api/categories',categories)
app.use('/api/news',news)
app.use('/api/ads',ads)
app.use('/api/widgets',widgets)
app.use('/api/uploads',uploads)
app.use('/api/map',map)
app.use('/api/plans',plans)
app.use((_req,res)=>res.status(404).json({error:'Ruta no encontrada'}))
app.use(errors)
export default app
if(!process.env.VERCEL){
  const port=Number(process.env.PORT??3000)
  migrate().then(()=>app.listen(port,()=>console.log(`API disponible en http://localhost:${port}`))).catch(error=>{console.error('No se pudo iniciar la base de datos',error);process.exitCode=1})
}
