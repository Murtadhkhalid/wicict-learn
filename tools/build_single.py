#!/usr/bin/env python3
"""Build one self-contained HTML file (app + all cases inline) for AirDrop / offline use. Usage: python3 build_single.py web out.html [case_id ...]"""
import base64, json, os, sys
web, out = sys.argv[1], sys.argv[2]
only = sys.argv[3:]  # optional case ids to include
rd = lambda p: open(os.path.join(web, p), encoding='utf-8').read()
b64 = lambda p: base64.b64encode(open(os.path.join(web, p), 'rb').read()).decode()
cases = json.load(open(os.path.join(web, 'cases/index.json')))
if only:
    cases = [c for c in cases if c['id'] in only]
embed = {'cases': cases, 'meta': {}, 'files': {}, 'icon': 'data:image/png;base64,' + b64('icons/icon-192.png')}
for c in cases:
    base = f"cases/{c['id']}"
    embed['meta'][base] = json.load(open(os.path.join(web, base, 'case.json')))
    for f in ('ct.bin.gz', 'labels.bin.gz'):
        embed['files'][f'{base}/{f}'] = b64(f'{base}/{f}')
embed['tumours'] = json.load(open(os.path.join(web, 'tumours/index.json')))
for c in embed['tumours']:
    for f in ('ct.bin.gz', 'mask.bin.gz'):
        embed['files'][f"tumours/{c['id']}/{f}"] = b64(f"tumours/{c['id']}/{f}")
js = ''.join(f'<script>\n{rd(p)}\n</script>\n' for p in ('js/structures.js', 'js/i18n.js', 'js/viewer.js', 'js/contour.js', 'js/rt.js', 'js/rt_physics.js', 'js/rt_anim2.js', 'js/rt_colorectal.js', 'js/rt_linac.js', 'js/tumours.js'))
html = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>wiciCT Learn</title>
<link rel="icon" href="{embed['icon']}"><link rel="apple-touch-icon" href="{embed['icon']}">
<style>\n{rd('css/app.css')}\n</style></head>
<body><div id="app"><div class="loading">Loading…<br><small>If this text never changes, this viewer is not running JavaScript. Open the file in an app that runs web pages.</small></div></div>
<script>window.onerror=function(m,s,l){{document.getElementById("app").innerHTML="<div class='loading err'>Error: "+m+" (line "+l+")</div>";}};window.onunhandledrejection=function(e){{window.onerror(String(e.reason),"",0)}};</script>
<script>window.EMBED = {json.dumps(embed)};</script>
{js}<script>\n{rd('js/app.js')}\n</script>
</body></html>"""
open(out, 'w', encoding='utf-8').write(html)
print(out, round(len(html) / 1e6, 2), 'MB')
