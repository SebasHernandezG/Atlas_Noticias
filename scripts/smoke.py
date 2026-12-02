import json, os, urllib.request, urllib.error, urllib.parse, uuid
from pathlib import Path
BASE=os.environ.get('API_URL','http://127.0.0.1:3001/api')
for line in (Path(__file__).resolve().parents[1]/'.env').read_text(encoding='utf-8').splitlines():
    if '=' in line and not line.lstrip().startswith('#'):
        key,value=line.split('=',1)
        os.environ.setdefault(key.strip(),value.strip())

def call(method,path,body=None,token=None):
    headers={'Content-Type':'application/json'}
    if token: headers['Authorization']='Bearer '+token
    data=json.dumps(body).encode() if body is not None else None
    req=urllib.request.Request(BASE+path,data=data,headers=headers,method=method)
    try:
        with urllib.request.urlopen(req,timeout=15) as response:
            raw=response.read()
            return response.status,json.loads(raw) if raw else None
    except urllib.error.HTTPError as error:
        raw=error.read()
        return error.code,json.loads(raw) if raw else None

admin_email=os.environ['ADMIN_EMAIL']
admin_password=os.environ['ADMIN_PASSWORD']
status,health=call('GET','/health'); assert status==200 and health['database']=='connected'
status,categories=call('GET','/categories'); assert status==200 and categories
status,admin=call('POST','/auth/login',{'email':admin_email,'password':admin_password}); assert status==200,status
admin_token=admin['token']
unique=uuid.uuid4().hex[:8]
status,client=call('POST','/auth/register',{'name':'Cliente Prueba','email':f'client-{unique}@example.test','password':'Testing123!','role':'client','plan':'reader'}); assert status==201,status
status,ad_user=call('POST','/auth/register',{'name':'Anunciante Prueba','email':f'ad-{unique}@example.test','password':'Testing123!','role':'advertiser','plan':'business'}); assert status==201,status
assert ad_user['user']['plan']=='reader', 'El registro no debe conceder un plan de pago'
status,_=call('POST','/categories',{'name':'Sin permiso','slug':'sin-permiso'},client['token']); assert status==403,status
slug='prueba-'+unique
status,cat=call('POST','/categories',{'name':'Prueba '+unique,'slug':slug},admin_token); assert status==201,status
status,cat=call('PUT','/categories/'+str(cat['id']),{'name':'Prueba editada '+unique,'slug':slug},admin_token); assert status==200,status
article={'title':'Noticia de prueba para integración '+unique,'slug':slug,'summary':'Resumen de prueba con suficiente longitud para validar.','content':'Contenido de prueba que verifica el alta, la edición, la consulta y la eliminación del artículo en PostgreSQL.','imageUrl':'/images/cop28-dubai.jpg','sourceName':'Fuente de prueba','sourceUrl':'https://example.org/fuente','categoryId':cat['id'],'keywords':['prueba','integración'],'locationName':'San José, Costa Rica','latitude':9.93,'longitude':-84.08,'status':'published'}
status,_=call('POST','/news',{**article,'sourceName':'','sourceUrl':''},admin_token); assert status==400,status
status,created=call('POST','/news',article,admin_token); assert status==201,status
id=created['id']
status,found=call('GET','/news?q='+urllib.parse.quote('integración')+'&category='+slug); assert status==200 and any(str(n['id'])==str(id) for n in found)
article['title']='Noticia actualizada para integración '+unique
status,_=call('PUT','/news/'+str(id),article,admin_token); assert status==200,status
status,detail=call('GET','/news/'+str(id)); assert status==200 and detail['title']==article['title']
status,packages=call('GET','/ads/packages'); assert status==200 and len(packages)==3
status,ad=call('POST','/ads',{'packageId':packages[0]['id'],'title':'Anuncio de prueba '+unique,'content':'Contenido publicitario de ejemplo con más de treinta caracteres para la validación.'},ad_user['token']); assert status==201,status
status,checkout=call('POST','/ads/'+str(ad['id'])+'/checkout',token=ad_user['token']); assert status==(200 if os.environ.get('STRIPE_SECRET_KEY') else 503),status
if status==200: assert checkout['url'].startswith('https://checkout.stripe.com/'),checkout
status,widget=call('GET','/widgets'); assert status==200 and ('weather' in widget)
status,_=call('DELETE','/news/'+str(id),token=admin_token); assert status==204,status
status,_=call('DELETE','/categories/'+str(cat['id']),token=admin_token); assert status==204,status
print('OK: salud, cuentas, roles, categorías y noticias CRUD, fuentes obligatorias, filtros, pauta, Checkout de prueba y widgets')

