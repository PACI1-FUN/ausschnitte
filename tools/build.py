#!/usr/bin/env python3
"""Erneuert Icons, Manifest und Service Worker in webapp/. Nach jeder Änderung an der App ausführen:

    python3 tools/build.py
"""
import hashlib
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "webapp"

icon = Image.open(ROOT / "assets/ausschnitte-hell.png").convert("RGB")
for name, size in [("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180), ("favicon-32.png", 32)]:
    icon.resize((size, size), Image.LANCZOS).save(APP / name)

manifest = {
    "name": "DAYEZO Ausschnitte", "short_name": "Ausschnitte", "lang": "de-CH",
    "description": "Zeitungsartikel und Notizen fotografieren, ordnen und wieder loswerden.",
    "start_url": "./", "scope": "./", "display": "standalone",
    "background_color": "#121315", "theme_color": "#F7F8FA",
    "icons": [{"src": f"icon-{s}.png", "sizes": f"{s}x{s}", "type": "image/png", "purpose": p} for s, p in [(192, "any"), (512, "any"), (512, "maskable")]],
}
(APP / "manifest.webmanifest").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# Texterkennung und KI-Bibliothek sind gross und kommen erst beim ersten Gebrauch in den Speicher
files = sorted(p for p in APP.rglob("*") if p.is_file() and p.name != "sw.js")
digest = hashlib.sha256(b"".join(p.relative_to(APP).as_posix().encode() + p.read_bytes() for p in files)).hexdigest()[:10]
core = ["./"] + [p.relative_to(APP).as_posix() for p in files if "vendor" not in p.parts and p.suffix != ".txt"]
(APP / "sw.js").write_text((ROOT / "tools/sw.template.js").read_text(encoding="utf-8").replace("__VERSION__", digest).replace("__DATEIEN__", json.dumps(core)), encoding="utf-8")
print("Version", digest, "-", len(core), "Dateien offline")
