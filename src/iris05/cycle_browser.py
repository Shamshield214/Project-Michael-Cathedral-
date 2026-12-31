from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,csv
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=sys.argv[1],args=['--no-sandbox'])
 for w in [1320,390,320]:
  p=b.new_page(offline=True,reduced_motion='reduce',viewport=dict(width=w,height=850),is_mobile=w<500,has_touch=w<500)
  errors=[]
  p.on('pageerror',lambda e:(errors.append(e.stack[:350]),print(errors,flush=True)))
  p.goto(Path('Michael_Iris_05_Relaxation.html').resolve().as_uri()+'#iris/lens')
  def l(n):return p.locator('#l15'+n)
  p.set_default_timeout(20000)
  def dump(n):
   with p.expect_download() as d:l(n).click()
   return d.value.path().read_bytes()
  def wait(n):p.wait_for_function("s=>document.querySelector('#l15phase').textContent.startsWith(s)",arg=n)
  l('Physics').click();l('count').select_option('500')
  for key in ['wind','rest','againTime']:l(key).fill('1')
  l('speed').select_option('4');l('dark').check();l('radius').select_option('0.05')
  l('begin').click();wait('Finished')
  assert '270 steps' in l('time').inner_text()
  data=list(csv.DictReader(dump('phaseCsv').decode().splitlines()))
  assert len(data)==16 and data[5]['phase']=='release' and data[10]['phase']=='restart'
  assert float(data[5]['retained'])==100 and len(dump('lifeCsv'))>40
  images=set()
  for key in ['largest','retained','alignment','clusters','grouped','separated']:
   l('phaseMetric').select_option(key);images.add(l('phasePlot').evaluate('e=>e.toDataURL()'))
  assert len(images)>=5
  assert p.evaluate('document.documentElement.scrollWidth')<=w+1
  l('recipe').evaluate("e=>e.closest('details').open=true")
  sample=dump('cloud');measure=dump('csv')
  l('again').click()
  p.wait_for_function("document.querySelector('#l15notice').textContent.startsWith('Replay complete')")
  assert sample==dump('cloud') and measure==dump('csv')
  l('wind').fill('0');l('rest').fill('50');l('begin').click()
  assert float(l('e').input_value())==0
  l('end').click();assert abs(float(l('e').input_value())-.53)<1e-9
  assert not errors,errors
  print(w,'cycle / controls / plots / replay passed',flush=True)
  p.close()
 b.close()
