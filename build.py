from pathlib import Path
import json
root=Path(__file__).resolve().parent
src=root/'src'
tpl=(src/'shell.html').read_text()
cfg=json.dumps(json.loads((src/'block.json').read_text()),ensure_ascii=False).replace('<','\\u003c')
files=['config.js','engine.js','scene.js','weather.js','camera.js','app.js']
chunks=[(root/'vendor'/'three.min.js').read_text()]+[(src/f).read_text() for f in files]
assert all('</script' not in x.lower() for x in chunks)
app=tpl.replace('<!-- EMBED -->',f'<script type="application/json" id="block-data">{cfg}</script>\n'+''.join('<script>\n'+x+'\n</script>\n' for x in chunks))
dst=root/'dist'
dst.mkdir(exist_ok=True)
(dst/'Blok-Kenari.html').write_text(app,encoding='utf-8')
print(f'Demo offline: {len(app.encode()):,} bytes')
