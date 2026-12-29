"""Optional browser fallback tests. Run with the HTML and a Chromium executable as arguments."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,hashlib,sys
file=Path(sys.argv[1] if len(sys.argv)>1 else 'Michael_Iris_04_3.html').resolve()
report={'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'errors':[],'network':[],'devices':[]}
with sync_playwright() as pw:
 for w,h,gpu in [(320,640,False),(390,844,True),(1280,720,False)]:
  b=pw.chromium.launch(executable_path=sys.argv[2] if len(sys.argv)>2 else None,args=['--no-sandbox']+([] if gpu else ['--disable-webgl']))
  page=b.new_page(offline=True,viewport={'width':w,'height':h},has_touch=w<600,is_mobile=w<600)
  page.set_default_timeout(10000)
  page.on('pageerror',lambda e:report['errors'].append(str(e)[:220]))
  page.on('request',lambda r:report['network'].append(r.url[:120]) if r.url.startswith(('http://','https://')) else None)
  page.goto(file.as_uri()+'#forge')
  page.wait_for_selector('#fquestion')
  assert not page.locator('#enter03').count()
  page.wait_for_selector('.crew6 .art6')
  assert page.evaluate("!$('#actors4') && getComputedStyle($('.art6')).backgroundImage.startsWith('url(')")
  page.locator('#next6').click()
  assert page.locator('#sham4').inner_text()
  page.click('#demo4');page.wait_for_timeout(1450)
  assert page.evaluate("$('.stage4').dataset.state==='locked'")
  page.click('#open4')
  assert page.evaluate("$('.stage4').dataset.state==='corrected'")
  page.click('#ftiming');assert page.evaluate("$('.stage4').dataset.state==='sync'")
  assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
  page.evaluate("location.hash='labs/72'");page.wait_for_selector('#curveLab')
  page.locator('summary').filter(has_text='3D experiments').first.click();page.click('#step4')
  assert 'Step 1 ' in page.inner_text('#sample4')
  assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
  page.evaluate("location.hash='iris/notes'");page.wait_for_selector('#events4')
  page.click('#listen4');page.wait_for_function("$('#paudio').currentTime>.02");page.click('#stop4')
  page.evaluate("location.hash='support'");page.wait_for_selector('#singverse p')
  assert page.evaluate("!$('main audio') && !$('.stage4') && $('#record5').paused")
  report['devices'].append({'width':w,'height':h,'WebGLDisabled':not gpu,'passed':True})
  b.close()
Path('portable.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report,indent=2))
assert not report['errors'] and not report['network']
