from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path('docs/preview');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
  browser=p.chromium.launch(headless=True)
  for label,w,h in [('desktop',1440,900),('mobile',390,844)]:
    page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
    page.goto('http://127.0.0.1:5173/',wait_until='domcontentloaded')
    page.get_by_text('Noticias verificadas').wait_for(timeout=15000)
    page.get_by_text('La UE fija plazos para extender los pagos instantáneos en euros',exact=True).first.wait_for(timeout=15000)
    page.locator('.portal').screenshot(path=str(out/f'portal-{label}.png'),animations='disabled')
    print(label,'h1=',page.locator('h1').inner_text(),'overflow=',page.evaluate('document.documentElement.scrollWidth > innerWidth'))
    if label=='desktop':
      page.locator('.tabs button').nth(1).click()
      print('hero change=', 'pagos instantáneos' in page.locator('h1').inner_text())
      page.get_by_role('textbox',name='Buscar noticias').last.fill('metro')
      page.get_by_text('El Metro de Bogotá completó 16 kilómetros de viaducto en julio de 2026',exact=True).first.wait_for(timeout=10000)
      print('search=',page.locator('.portal-news article').count())
    page.close()
  browser.close()

