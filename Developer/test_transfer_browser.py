"""Offline browser regression for the new UI. Usage: python test_transfer_browser.py [HTML] [Chromium executable]."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
target=Path(sys.argv[1] if len(sys.argv)>1 else '../Michael_Iris_04_3.html').resolve()
exe=sys.argv[2] if len(sys.argv)>2 else None
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox'])
    context=browser.new_context(offline=True,accept_downloads=True,viewport={'width':1280,'height':840})
    errors=[];page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(target.as_uri()+'#transfer',wait_until='domcontentloaded')
    page.wait_for_selector('#irGenerate',timeout=30000)
    page.locator('#irModel').fill('Synthetic UI test fixture')
    page.locator('#irModel').dispatch_event('change')
    page.locator('#irArm').select_option('A')
    page.locator('#irGenerate').click()
    assert 'IRIS participant packet' in page.input_value('#irPacket')
    with page.expect_download() as dl:page.click('#irDownload')
    assert Path(dl.value.path()).read_text()==page.input_value('#irPacket')
    raw=page.evaluate('''()=>JSON.stringify({trial_id:transferTrials[transferActive].id,attachment_access:"not_applicable",answers:Object.fromEntries(IrisTransfer.tasks(transferTrials[transferActive].seed).map(t=>[t.id,{answer:t.answer,confidence:1,evidence:"synthetic test only"}]))})''')
    page.locator('#irReply').fill(raw);page.locator('#irScore').click()
    assert '8 / 8 correct' in page.locator('#irGrade').inner_text()
    assert page.locator('#irReply').is_disabled()
    page.locator('#irArm').select_option('D');page.locator('#irGenerate').click()
    page.locator('#irReply').fill('Synthetic malformed test');page.locator('#irMissing').click()
    assert '0 / 8 correct' in page.locator('#irGrade').inner_text()
    assert '-100.0 percentage points' in page.locator('#irPair').inner_text()
    with page.expect_download() as dl:page.click('#irExport')
    ledger=Path(dl.value.path()).read_bytes()
    assert len(json.loads(ledger)['trials'])==2
    with page.expect_download() as dl:page.click('#irCSV')
    assert len(Path(dl.value.path()).read_text().splitlines())==3
    page.reload();page.wait_for_selector('#irGenerate')
    page.locator('#irImport').set_input_files({'name':'ledger.json','mimeType':'application/json','buffer':ledger})
    page.wait_for_function('transferTrials.length===2')
    assert '-100.0 percentage points' in page.locator('#irPair').inner_text()
    for width in [390,320]:
        page.set_viewport_size({'width':width,'height':800})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
    assert not errors,errors
    print(json.dumps({'browserUI':'pass','widths':[1280,390,320],'trialData':'synthetic fixtures only','errors':errors}))
    browser.close()
