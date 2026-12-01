from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parent.parent
creds={}
for line in (root/'.env').read_text().splitlines():
    if '=' in line and not line.startswith('#'):
        key,value=line.split('=',1);creds[key]=value
out=root/'docs'/'preview';out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1440,'height':900})
    page.goto('http://127.0.0.1:5173/',wait_until='domcontentloaded')
    page.locator('.portal-news article').first.wait_for()
    page.locator('.portal-news article button').first.click()
    page.locator('.map-view img').first.evaluate('(img) => img.decode()');page.locator('.article-detail').screenshot(path=str(out/'article-map.png'),animations='disabled')
    page.locator('.portal-tabs button').nth(1).click()
    page.get_by_label('Correo').fill(creds['ADMIN_EMAIL'])
    page.get_by_label('Contraseña').fill(creds['ADMIN_PASSWORD'])
    page.locator('.account-panel .submit').click()
    page.locator('.admin-grid').wait_for(timeout=10000)
    page.locator('.portal').screenshot(path=str(out/'admin-panel.png'),animations='disabled')
    print('article map and admin screenshots captured; admin form=',page.locator('.admin-grid form').count())
    browser.close()

