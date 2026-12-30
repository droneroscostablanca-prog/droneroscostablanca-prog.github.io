"""Rebuild noscript list from same source as UI; no external resources."""
import html,json,re,subprocess
from pathlib import Path
base=Path(__file__).resolve().parent
models=json.loads(subprocess.check_output(['node','-e','global.window={};require('+json.dumps(str(base/'datos.js'))+');console.log(JSON.stringify(window.DCB_MODELOS))'],text=True))
def e(s): return html.escape(str(s),quote=True)
items=[]
for d in models:
    name=e(d['marca']+' '+d['modelo'])
    mass=e(d['peso']+' g') if d['peso'] is not None else 'Consultar fabricante'
    items.append(f'<li><strong>{name}</strong> · {mass} · <a href="{e(d["fuente"])}">Ficha oficial</a> · <a href="{e(d["manual"])}">Manuales</a></li>')
html_file=base.parent/'enciclopedia.html'
old=html_file.read_text()
new,n=re.subn(r'(<ul class="fallback-list">).*?(</ul></noscript>)',lambda m:m.group(1)+''.join(items)+m.group(2),old,count=1,flags=re.S)
assert n==1
html_file.write_text(new)
