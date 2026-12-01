import { useEffect, useState } from 'react'
import Portal from './Portal'
import './App.css'

const stories = [
  {city:'Dubái',coords:'25.20° N, 55.27° E',category:'CIENCIA Y CLIMA',title:'La COP28 pide triplicar la capacidad renovable mundial para 2030',summary:'El balance global de la cumbre llama a acelerar las renovables y la eficiencia energética antes de 2030.',short:'Acuerdo COP28',source:'ONU Cambio Climático',sourceUrl:'https://unfccc.int/cop28/5-key-takeaways',dot:[320,140]},
  {city:'Fráncfort',coords:'50.11° N, 8.68° E',category:'ECONOMÍA',title:'La UE fija plazos para extender los pagos instantáneos en euros',summary:'El reglamento adoptado en 2024 establece obligaciones para recibir y enviar transferencias instantáneas.',short:'Pagos en euros',source:'Banco Central Europeo',sourceUrl:'https://www.ecb.europa.eu/paym/retail/instant_payments/html/instant_payments_regulation.en.html',dot:[405,128]},
  {city:'Bogotá',coords:'4.71° N, 74.07° O',category:'CIUDADES',title:'El Metro de Bogotá completó 16 kilómetros de viaducto en julio de 2026',summary:'La Alcaldía reportó un avance general del 80,37 % al cierre de junio de 2026.',short:'Metro de Bogotá',source:'Alcaldía de Bogotá',sourceUrl:'https://bogota.gov.co/mi-ciudad/movilidad/obras-linea-1-del-metro-de-bogota-16-kilometros-de-viaducto-2026',dot:[225,178]},
]

function Atlas({active,motion}:{active:number,motion:boolean}){
  const story=stories[active]
  return <div className={'atlas '+(motion?'':'static')} role="img" aria-label={'Mapa editorial de '+story.city}>
    <svg viewBox="0 0 600 420" aria-hidden="true">
      <g className="grid"><circle cx="300" cy="175" r="116"/><circle cx="300" cy="175" r="74"/><path d="M184 175h232M300 59v232M224 85q76 180 152 0M224 265q76-180 152 0"/></g>
      <path className="terrain back" d="M0 245L50 210l52 10 55-59 53 18 58-62 58 39 50-22 52 55 70-26 102 43v214H0Z" fill="#505451"/>
      <path className="terrain front" d="M0 298l70-34 65 12 68-39 71 27 62-41 69 40 65-23 60 34 70-10v156H0Z" fill="#383b39"/>
      <path className="route" d="M60 265C129 189 170 220 218 190S307 134 353 159s84 24 134-25" fill="none" stroke="#929692" strokeWidth="3"/>
      <path className="city back" d="M0 332h25v-55h38v55h17v-91h28v91h34v-65h35v65h26v-108h35v108h24v-69h40v69h27v-101h38v101h29v-69h30v69h42v-88h43v88h15v88H0Z" fill="#272a28"/>
      <path className="city front" d="M0 359h35v-71h31v71h31v-46h43v46h23v-83h44v83h18v-63h45v63h22v-86h38v86h22v-54h40v54h17v-94h41v94h31v-60h42v60h37v61H0Z" fill="#191b1a"/>
      <circle className="halo" cx={story.dot[0]} cy={story.dot[1]} r="23" fill="#929692" opacity=".24"/><circle className="marker" cx={story.dot[0]} cy={story.dot[1]} r="7" fill="#cbd0ca"/>
    </svg>
    <div className="atlas-caption"><small>ATLAS EDITORIAL · {story.city.toUpperCase()}</small><strong>{story.short}</strong></div>
  </div>
}

function App(){
  const [active,setActive]=useState(0)
  const [motion,setMotion]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [theme,setTheme]=useState<'light'|'dark'>(()=>{
    const saved=localStorage.getItem('globalnews_theme')
    return saved==='light'||saved==='dark'?saved:window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'
  })
  const [activeSection,setActiveSection]=useState<'atlas'|'news'|'account'|'ads'|'admin'>('atlas')
  const [navigation,setNavigation]=useState<{view:'news'|'account'|'ads';focusSearch?:boolean;id:number}|null>(null)
  const [sessionName,setSessionName]=useState<string|null>(null)
  const [logoutRequest,setLogoutRequest]=useState(0)
  function openPortal(view:'news'|'account'|'ads',focusSearch=false){setActiveSection(view);setNavigation({view,focusSearch,id:Date.now()})}
  useEffect(()=>{if(!motion)return;const id=window.setInterval(()=>setActive(v=>(v+1)%stories.length),9000);return()=>window.clearInterval(id)},[motion])
  useEffect(()=>{document.documentElement.classList.toggle('motion-off',!motion);return()=>document.documentElement.classList.remove('motion-off')},[motion])
  useEffect(()=>{
    document.documentElement.dataset.theme=theme
    document.documentElement.style.colorScheme=theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#17191a':'#f3f1eb')
    localStorage.setItem('globalnews_theme',theme)
  },[theme])
  const story=stories[active]
  return <>
    <div className="edition"><span>GLOBALNEWS · EDICIÓN INTERNACIONAL</span><span>Noticias con fuentes consultables</span><div className="edition-controls"><button type="button" className="theme-toggle" onClick={()=>setTheme(v=>v==='light'?'dark':'light')} aria-pressed={theme==='dark'}>{theme==='light'?'◐ Modo oscuro':'◑ Modo claro'}</button><button type="button" className="motion-toggle" onClick={()=>setMotion(v=>!v)} aria-pressed={!motion}><span aria-hidden="true">{motion?'Ⅱ':'▶'}</span>{motion?'Modo estático':'Reanudar animación'}</button></div></div>
    <header className="header"><a className="brand" href="#inicio" onClick={()=>{setNavigation(null);setActiveSection('atlas')}}><span className="brand-icon">✦</span><span>Global<span>News</span><small>EL MUNDO EN CONTEXTO</small></span></a><nav aria-label="Navegación principal"><a href="#inicio" aria-current={activeSection==='atlas'?'page':undefined} onClick={()=>{setNavigation(null);setActiveSection('atlas')}}>Atlas</a><button type="button" aria-current={activeSection==='news'?'page':undefined} onClick={()=>openPortal('news')}>Noticias</button><button type="button" onClick={()=>openPortal('news',true)}>Buscar y filtrar</button><button type="button" aria-current={activeSection==='ads'?'page':undefined} onClick={()=>openPortal('ads')}>Publicidad</button></nav><div className="header-account"><button className="subscribe" type="button" aria-current={activeSection==='account'?'page':undefined} onClick={()=>openPortal('account')}>Mi cuenta</button>{sessionName&&<button className="header-logout" type="button" onClick={()=>setLogoutRequest(v=>v+1)}>Cerrar sesión</button>}</div></header>
    <main id="inicio"><section className="hero"><div className="hero-copy" key={active}><div className="hero-meta"><b>ATLAS EDITORIAL</b> {story.city} · {story.coords}</div><p className="category">{story.category} · HISTORIA DESTACADA</p><h1>{story.title}</h1><p className="summary">{story.summary}</p><a className="hero-source" href={story.sourceUrl} target="_blank" rel="noopener noreferrer">Fuente: {story.source} ↗</a><div className="actions"><a className="primary" href="#portal" onClick={()=>openPortal('news')}>Explorar noticias ↗</a><a href="#portal" onClick={()=>openPortal('news')}>Ver más noticias →</a></div><div className="tabs" role="tablist" aria-label="Historias destacadas">{stories.map((item,i)=><button key={item.city} role="tab" aria-selected={i===active} onClick={()=>setActive(i)}><small>0{i+1} · {item.city}</small><strong>{item.short}</strong></button>)}</div></div><Atlas active={active} motion={motion}/><div className="scroll-hint">DESLIZA PARA EXPLORAR ↓</div></section></main>
    <Portal navigation={navigation} onViewChange={setActiveSection} onSessionChange={setSessionName} logoutRequest={logoutRequest}/>
    <footer className="site-footer"><div className="footer-main"><div><strong>GlobalNews</strong><p>Historias situadas en el mapa, con enlaces a sus fuentes originales.</p></div><nav aria-label="Enlaces del pie de página"><button type="button" onClick={()=>openPortal('news')}>Noticias</button><button type="button" onClick={()=>openPortal('ads')}>Publicidad</button><button type="button" onClick={()=>openPortal('account')}>Mi cuenta</button></nav></div><div className="footer-bottom"><span>© 2026 GlobalNews · Proyecto académico</span><span>Las pautas se identifican como contenido patrocinado.</span></div></footer>
  </>
}
export default App

