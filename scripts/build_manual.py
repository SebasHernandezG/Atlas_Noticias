from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs'/'manual-usuario.pdf'
PREVIEW=ROOT/'docs'/'preview'
W,H=A4
c=canvas.Canvas(str(OUT),pagesize=A4)
c.setTitle('GlobalNews — Manual de usuario')
GREEN=HexColor('#272a28')
GOLD=HexColor('#19617a')

def text(x,y,value,size=11,color=GREEN,font='Helvetica'):
    c.setFillColor(color);c.setFont(font,size);c.drawString(x,y,value)

def page(title,subtitle,steps,image=None,crop=None):
    c.setFillColor(HexColor('#f3f1eb'));c.rect(0,0,W,H,fill=1,stroke=0)
    c.setFillColor(GREEN);c.rect(0,H-92,W,92,fill=1,stroke=0)
    text(36,H-39,'GLOBALNEWS  /  MANUAL DE USUARIO',10,HexColor('#ffffff'),'Helvetica-Bold')
    text(36,H-68,title,22,HexColor('#ffffff'),'Helvetica-Bold')
    text(36,H-119,subtitle,11)
    y=H-149
    for number,lines in enumerate(steps,1):
        text(38,y,f'{number:02d}',12,GOLD,'Helvetica-Bold')
        for line in lines:
            text(69,y,line,10)
            y-=15
        y-=11
    if image:
        img=Image.open(PREVIEW/image).convert('RGB')
        if crop: img=img.crop(crop(img.width,img.height))
        temp=PREVIEW/('_manual_'+image)
        img.save(temp,quality=88)
        available_h=max(100,y-52)
        iw,ih=img.size
        scale=min((W-72)/iw,available_h/ih)
        draw_w,draw_h=iw*scale,ih*scale
        c.drawImage(str(temp),36,38,width=draw_w,height=draw_h)
        temp.unlink()
    text(36,21,'Proyecto final de Programación en Ambiente Web II',8,HexColor('#617165'))
    text(W-58,21,str(c.getPageNumber()),8)
    c.showPage()

page('Consultar noticias','Flujo de cliente lector',[
    ['Abra la portada y vaya a "Noticias verificadas".'],
    ['Busque un tema o seleccione una categoría. La lista viene de PostgreSQL.'],
    ['Pulse “Leer noticia y ver mapa” para consultar texto, etiquetas y ubicación.'],
    ['En "Mi cuenta" puede registrarse y escoger Lector, Premium o Empresa.'],
], 'portal-desktop.png')
page('Planes de acceso','Registro y pago de prueba',[
    ['Lector es gratuito y se activa al crear la cuenta.'],
    ['Premium cuesta USD 4.99 y Empresa USD 9.99 por 30 dias.'],
    ['Si elige un plan de pago, Stripe abre la pasarela de prueba.'],
    ['El plan se activa solo cuando Stripe confirma el pago.'],
    ['El acceso vence a los 30 dias; no se renueva automaticamente.'],
], 'registro-planes.png')
page('Artículo y mapa','Vista de noticia con ubicación',[
    ['El administrador asigna latitud, longitud y nombre de ubicación.'],
    ['El mapa carga mosaicos de OpenStreetMap por la API local.'],
    ['Clima y tipo de cambio se obtienen de servicios externos.'],
], 'article-map.png')
page('Administrar contenido','Flujo de administrador',[
    ['Configure ADMIN_EMAIL y ADMIN_PASSWORD en .env y ejecute el seed.'],
    ['Ingrese con esas credenciales y abra “Administración”.'],
    ['Cree o edite noticias: titular, imagen, categoría, palabras clave y ubicación.'],
    ['Elija “Publicada” para hacer visible una noticia.'],
    ['Cree, edite o elimine categorías desde el panel lateral.'],
], 'admin-panel.png', lambda w,h:(0,0,w,min(h,int(h*.72))))
page('Contratar publicidad','Flujo de cliente publicitario',[
    ['Registre una cuenta de “Cliente publicitario” e ingrese.'],
    ['Elija ficha de negocio, anuncio de producto o publirreportaje.'],
    ['Adjunte imagen, título y contenido; guarde la pauta.'],
    ['Pulse “Pagar en línea”; Stripe requiere STRIPE_SECRET_KEY de prueba.'],
    ['Tras confirmarse el pago, un administrador debe aprobar la pauta.'],
    ['La pauta aprobada se muestra como “Contenido patrocinado”.'],
])
c.save()
print(OUT)
