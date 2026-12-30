"""Rebuild noscript list from same source as UI; no external resources."""
import html,json,re,subprocess,hashlib
from pathlib import Path
base=Path(__file__).resolve().parent
models=json.loads(subprocess.check_output(['node','-e','global.window={};require('+json.dumps(str(base/'datos.js'))+');console.log(JSON.stringify(window.DCB_MODELOS))'],text=True))
# Refuse to publish photos with missing attribution, reused files, incorrect model IDs or mismatched hashes.
photo_source=(base/'fotos.js').read_text()
photo_json=re.search(r'window\.DCB_FOTOS\s*=\s*(\{.*\});\s*$',photo_source,re.S)
assert photo_json,'Missing or invalid photo index'
photos=json.loads(photo_json.group(1))
model_names={d['id']:d['marca']+' '+d['modelo'] for d in models}
seen_paths=set()
seen_hashes=set()
for k,p in photos.items():
    assert k in model_names and p['modelo']==model_names[k],f'Wrong photo model: {k}'
    assert all(p.get(field) for field in ('archivo','fuente','autor','licencia','licenciaUrl','sha256')),f'Incomplete photo credits: {k}'
    assert p['fuente'].startswith('https://') and p['licenciaUrl'].startswith('https://'),f'Invalid credit URLs: {k}'
    assert re.match(r'^(CC BY(?:-SA)? [1234]\.\d|CC0|Public domain)',p['licencia']),f'License not reusable: {k}'
    assert re.fullmatch(r'enciclopedia/fotos/'+re.escape(k)+r'-[a-f0-9]{12}\.webp',p['archivo']),f'Wrong photo path: {k}'
    f=base.parent/p['archivo']
    sha=hashlib.sha256(f.read_bytes()).hexdigest()
    assert sha==p['sha256'] and f.stem.endswith(sha[:12]),f'Photo hash mismatch: {k}'
    assert sha not in seen_hashes and p['archivo'] not in seen_paths,f'Duplicate photo: {k}'
    seen_hashes.add(sha)
    seen_paths.add(p['archivo'])
print(f'Validated {len(photos)} model-specific photos out of {len(models)} models.')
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
# Content version avoids stale cached scripts after publication.
for filename in ("datos.js","fotos.js","app.js","estilos.css"):
    digest=hashlib.sha256((base/filename).read_bytes()).hexdigest()[:12]
    new,n=re.subn(r'((?:src|href)="enciclopedia/'+re.escape(filename)+r')(?:\?v=[a-f0-9]+)?(")',lambda m:m.group(1)+"?v="+digest+m.group(2),new,count=1)
    assert n==1,filename
html_file.write_text(new)
