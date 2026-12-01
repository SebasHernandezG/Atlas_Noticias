from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(headless=True)
 page=b.new_page(viewport={'width':1440,'height':900})
 page.goto('http://127.0.0.1:5173/',wait_until='domcontentloaded')
 page.locator('.portal-news article button').first.click()
 frame=page.locator('.article-detail iframe')
 print('src=',frame.get_attribute('src'))
 page.wait_for_timeout(3500)
 print('frame=',page.frames[-1].url)
 print('visible=',frame.is_visible())
 frame.screenshot(path='docs/preview/map-only.png')
 b.close()
