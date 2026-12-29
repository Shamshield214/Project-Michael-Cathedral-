"""Assemble from extracted templates with the existing (unchanged) Wasm binary, no Blood compiler necessary."""
from pathlib import Path
import base64,hashlib,json
root=Path(__file__).resolve().parent
web=root/'web'
from hydrate import hydrate
hydrate()
css=(web/'crew.css').read_bytes()
for f in ['stand','land','dive','poses','dark','serpent']:
    marker=('@'+f.upper()+'@').encode()
    assert css.count(marker)==1
    css=css.replace(marker,base64.b64encode((web/(f+'.webp')).read_bytes()))
code=(web/'companions.js').read_bytes().replace(b'@IRIS_WASM@',base64.b64encode((root/'iris.wasm').read_bytes()))
parts=[(web/'open.html').read_bytes(),css,(web/'main.html').read_bytes(),code]+[(web/f).read_bytes() for f in ['end.html','transfer_core.js','transfer_ui.js','start.html']]
data=b''.join(parts);index=json.loads((root/'files.json').read_text())
dest=root/index['filename'];dest.write_bytes(data)
digest=hashlib.sha256(data).hexdigest()
print(dest.name,len(data),digest,'matches release' if digest==index['sha256'] else 'modified build')
