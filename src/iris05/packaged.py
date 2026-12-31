from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=sys.argv[1],args=['--no-sandbox'])
 p=b.new_page(offline=True,reduced_motion='reduce')
 p.goto(Path('Offline.html').resolve().as_uri())
 with p.expect_download() as d:p.click('#download')
 assert d.value.path().read_bytes()==Path('Michael_Iris_05_Relaxation.html').read_bytes()
 print('Identical offline HTML')
 p.goto(Path('index.html').resolve().as_uri()+'#iris/lens')
 p.wait_for_selector('#l15begin')
 p.click('#l15step')
 assert '1 steps' in p.inner_text('#l15time')
 print('GitHub folder build opened and stepped')
 b.close()
