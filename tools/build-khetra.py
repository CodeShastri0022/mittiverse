#!/usr/bin/env python3
"""Build the stand-alone KHETRA site for takoyamaplantscience.org from khetra/ and the shared code.

Usage: python3 tools/build-khetra.py <output folder>
The source stays in this repository. Edit khetra/ here, run this, and push the output to the khetra repository.
"""
import hashlib, pathlib, re, shutil, sys

SITE, HOME = "takoyamaplantscience.org", "https://takoyamaplantscience.online/"
ROOT, OUT = pathlib.Path(__file__).resolve().parent.parent, pathlib.Path(sys.argv[1]).resolve()
SHARED = ["util", "props", "audio", "farms", "catalogue", "desh"]

for old in ("js", "lib", "vendor", "img", "icons"):
    shutil.rmtree(OUT / old, ignore_errors=True)
shutil.copytree(ROOT / "khetra", OUT, dirs_exist_ok=True)
shutil.copytree(ROOT / "vendor", OUT / "vendor")
shutil.copytree(ROOT / "icons", OUT / "icons")
shutil.copytree(ROOT / "img/crops", OUT / "img/crops")
(OUT / "lib").mkdir()
for n in SHARED:
    shutil.copy(ROOT / f"js/{n}.js", OUT / f"lib/{n}.js")

RULES = [("../../js/", "../lib/"), ("../img/", "img/"), ("../icons/", "icons/"), ("../sw.js", "sw.js"), ('"scope":"../"', '"scope":"./"'),
         ('href="../', f'href="{HOME}'), ("takoyamaplantscience.online/khetra/cover.jpg", f"{SITE}/cover.jpg"), ('hostname === "takoyamaplantscience.online"', f'hostname === "{SITE}"')]
for f in [OUT / "index.html", OUT / "manifest.webmanifest", *(OUT / "js").glob("*.js")]:
    s = re.sub(r'<script id="move">.*?</script>\n', "", f.read_text(), flags=re.S)
    for a, b in RULES:
        s = s.replace(a, b)
    left = [m for m in re.findall(r'\.\./[^"`\s]*', s) if not m.startswith("../lib/")]
    if left:
        sys.exit(f"{f.name}: unknown path {left}")
    f.write_text(s)

core = ["./", "style.css", "manifest.webmanifest", *sorted(str(p.relative_to(OUT)) for d in ("js", "lib", "vendor") for p in (OUT / d).glob("*.js"))]
tag = hashlib.sha1(b"".join((OUT / p).read_bytes() for p in ["index.html", *core[1:]])).hexdigest()[:8]
sw = (ROOT / "sw.js").read_text()
sw = re.sub(r"const V = .*", f'const V = "khetra-{tag}", CORE = {core};'.replace("'", '"'), sw).replace('"mittiverse-"', '"khetra-"')
sw = sw.replace('caches.match(e.request.url.includes("/khetra/") ? "khetra/" : "./")', 'caches.match("./")')
(OUT / "sw.js").write_text(sw)
(OUT / "CNAME").write_text(SITE + "\n")
(OUT / "README.md").write_text(f"# KHETRA by MITTIVERSE\n\nThe site at https://{SITE}. These files are built from the `mittiverse` repository with `tools/build-khetra.py`; make changes there.\n\nThree.js is used under the MIT licence, see `vendor/three-LICENSE.txt`.\n")
print("built", tag)
