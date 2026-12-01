export default function MapView({latitude,longitude,name}:{latitude:number;longitude:number;name:string}){
  const lat=Math.max(-85.0511,Math.min(85.0511,latitude))
  const z=12,scale=2**z
  const x=(longitude+180)/360*scale
  const sin=Math.sin(lat*Math.PI/180)
  const y=(1-Math.log((1+sin)/(1-sin))/(2*Math.PI))/2*scale
  const cx=Math.floor(x),cy=Math.floor(y)
  const tiles=[-1,0,1].flatMap(dy=>[-1,0,1].map(dx=>({x:cx+dx,y:cy+dy,dx,dy})))
  return <div className="map-view" role="img" aria-label={'Mapa de '+name}>
    {tiles.map(tile=><img key={tile.x+'-'+tile.y} src={`/api/map/${z}/${tile.x}/${tile.y}.png`} alt="" loading="lazy" style={{left:`calc(50% + ${(tile.x-x)*256}px)`,top:`calc(50% + ${(tile.y-y)*256}px)`}}/>)}
    <span className="map-pin" aria-hidden="true">●</span><span className="map-attribution">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors</span>
  </div>
}
