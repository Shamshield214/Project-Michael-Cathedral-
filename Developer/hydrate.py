"""Recover exact embedded payloads from versioned, hash-checked local assets.

This is a packaging step only. It uses no network, no compiler and no AI service.
The generated HTML templates may be deleted and rehydrated after editing their
tracked .template.html sources.
"""
from pathlib import Path
import base64
import hashlib
import json

ROOT = Path(__file__).resolve().parent

def digest(data):
    return hashlib.sha256(data).hexdigest()

def hydrate():
    manifest = json.loads((ROOT / "assets/manifest.json").read_text(encoding="utf-8"))
    for name, assets in manifest.items():
        dest = ROOT / "web" / name
        template = dest.with_suffix(".template.html")
        content = template.read_bytes()
        for asset in assets:
            marker = asset["marker"].encode("ascii")
            if content.count(marker) != 1:
                raise ValueError(f"{name}: expected one {asset['marker']}")
            chunks = []
            for chunk in asset["chunks"]:
                part = (ROOT / chunk["path"]).read_bytes()
                if len(part) != chunk["size"] or digest(part) != chunk["sha256"]:
                    raise ValueError(f"Payload part integrity failed: {chunk['path']}")
                chunks.append(part)
            data = b"".join(chunks)
            if len(data) != asset["size"] or digest(data) != asset["sha256"]:
                raise ValueError(f"Payload integrity failed for {asset['marker']}")
            content = content.replace(marker, base64.b64encode(data), 1)
        if b"@@PAYLOAD_" in content:
            raise ValueError(f"Unresolved payload marker in {name}")
        dest.write_bytes(content)
        print(f"Hydrated {name}: {len(content)} bytes")

if __name__ == "__main__":
    hydrate()
