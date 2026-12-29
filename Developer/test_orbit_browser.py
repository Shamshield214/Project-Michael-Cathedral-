"""Real browser coverage for expanded Iris canvases. Pixel comparison uses paused simulations."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
html=Path(sys.argv[1] if len(sys.argv)>1 else 'Michael_Iris_04_3.html').resolve()
exe=sys.argv[2] if len(sys.argv)>2 else None
routes=[('iris/volume','v3','vlabel'),('iris/swarm','exploreCanvas','xmetrics'),('iris/coupled','icloud','istat')]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox'])
    results=[]
    for width in (1280,390):
        context=browser.new_context(offline=True,viewport={'width':width,'height':800},reduced_motion='reduce')
        page=context.new_page();errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
        for route,name,state in routes:
            page.goto(html.as_uri()+'#'+route,wait_until='domcontentloaded')
            canvas=page.locator('#'+name);canvas.wait_for(timeout=30000)
            # Explicitly pause if the route starts running despite reduced motion.
            if route=='iris/swarm':
                btn=page.locator('[data-do=xrun]')
                if 'Pause' in btn.inner_text():btn.click()
            if route=='iris/volume':
                btn=page.locator('[data-do=run3]')
                if 'Pause' in btn.inner_text():btn.click()
            before=page.locator('#'+state).inner_text()
            toggle=page.locator('#'+name+'-expand');toggle.scroll_into_view_if_needed();toggle.click()
            assert toggle.get_attribute('aria-expanded')=='true'
            old=canvas.evaluate('c=>c.toDataURL()')
            r=canvas.bounding_box();assert r
            x=r['x']+r['width']*.45;y=r['y']+r['height']*.45
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+48,y+22,steps=6);page.mouse.up()
            after=canvas.evaluate('c=>c.toDataURL()');assert old!=after,(route,width,'rotation failed')
            assert page.locator('#'+state).inner_text()==before,(route,width,'camera changed solver state')
            canvas.press('ArrowLeft');assert canvas.evaluate('c=>c.toDataURL()')!=after
            canvas.press('Escape');assert toggle.get_attribute('aria-expanded')=='false'
            assert canvas.is_visible()
            results.append({'route':route,'width':width,'expandDragKeyboard':True})
        assert not errors,errors
        context.close()
    browser.close()
print(json.dumps(results,indent=2))
