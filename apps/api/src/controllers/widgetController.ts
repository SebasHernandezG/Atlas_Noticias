import type { Request,Response } from 'express'
import { HttpError } from '../http.js'

async function external(url:string){const response=await fetch(url,{signal:AbortSignal.timeout(6000)});if(!response.ok)throw new HttpError(502,'Servicio externo temporalmente no disponible');return response.json()}
export async function show(_req:Request,res:Response){
  const [weather,rate]=await Promise.allSettled([
    external('https://api.open-meteo.com/v1/forecast?latitude=9.93&longitude=-84.08&current=temperature_2m,weather_code&timezone=America%2FCosta_Rica'),
    external('https://open.er-api.com/v6/latest/USD')
  ])
  res.json({
    weather:weather.status==='fulfilled'?{city:'San José',temperature:weather.value.current.temperature_2m,code:weather.value.current.weather_code,observedAt:weather.value.current.time}:null,
    exchange:rate.status==='fulfilled'?{pair:'USD/CRC',value:rate.value.rates?.CRC,updatedAt:rate.value.time_last_update_utc}:null,
    errors:{weather:weather.status==='rejected',exchange:rate.status==='rejected'}
  })
}
