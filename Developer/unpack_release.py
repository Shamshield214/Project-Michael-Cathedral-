"""Unpack source templates and artwork from the signed-off build without duplicating the binary payloads in the ZIP."""
import base64, hashlib, json
from pathlib import Path
root=Path(__file__).resolve().parent
index=json.loads((root/'files.json').read_text(encoding='utf8'))
document=(root.parent/index['filename']).read_bytes()
def digest(data):return hashlib.sha256(data).hexdigest()
if digest(document)!=index['sha256']:
    raise SystemExit('Expected the unchanged 04.3 HTML one folder above this script.')
def recover(rel,meta):
    dest=root/rel
    chunk=document[meta['offset']:meta['offset']+meta['length']]
    if meta['base64']:chunk=base64.b64decode(chunk,validate=True)
    if digest(chunk)!=meta['sha256']:
        raise SystemExit('Offset or data mismatch for '+rel)
    dest.parent.mkdir(parents=True,exist_ok=True)
    if dest.exists():
        if chunk!=dest.read_bytes():raise SystemExit('Preserving your changes in '+rel+'. Extract a fresh developer folder for the original.')
    else:
        dest.write_bytes(chunk)
    print(rel,len(chunk))
for name,meta in index['parts'].items():recover(name,meta)
print('All extracted source files matched their checksums.')

