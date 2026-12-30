"""Synchronize exact aircraft names from official DJI index pages.
Only official named product links qualify. Never infer class/specs, scrape user data,
remove an existing record, store raw pages, or request unofficial sites.
"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit,urlunsplit
from urllib.request import Request,urlopen
import json,re,subprocess,datetime,unicodedata,argparse
BASE=Path(__file__).resolve().parent
DATA=BASE/'datos.js'
STATE=BASE/'estado-dji.json'
SOURCES={
 'Descargas DJI España':'https://www.dji.com/es/downloads',
 'Catálogo DJI España':'https://www.dji.com/es/camera-drones',
 'DJI Enterprise':'https://enterprise.dji.com/',
 'DJI Agriculture':'https://ag.dji.com/',
}
HOSTS={'www.dji.com','dji.com','enterprise.dji.com','ag.dji.com'}
UNKNOWN='Consultar fabricante'
# Strict names of established aircraft families; future families need editorial confirmation.
PATTERN=re.compile(r'^(?:Neo(?:\s+\d+[A-Z]?)?|Flip(?:\s+\d+[A-Z]?)?|FPV|Spark|(?:Mini|Air|Lito|Avata|Inspire|Phantom|Mavic|Matrice|Agras|FlyCart)\s+(?:[A-Za-z0-9.]+(?:\s+[A-Za-z0-9.]+){0,4}))$',re.I)
BAD=re.compile(r'\b(?:series?|serie|combo|kit|accessor(?:y|ies|ios)|battery|bater[ií]a|charger|charging|controller|controlador|goggles|care|propeller|h[eé]lice|hub|unit|dji fly|download|descargas|manual|software|station|dock|remote|mount|camera|c[aá]mara|filter|pack|strap|bag|enterprise series|plant|fpv system)\b',re.I)
# Generic series cards and aliases that already have separate named variants.
ALIASES={'mavic 2','mavic 2 enterprise','mavic 2 enterprise series','mavic 3 enterprise series','mavic 3 series','matrice 4 series','matrice 4d series','matrice 30 series','matrice 200 series','matrice 200 v2 series','inspire 1 pro/raw','phantom 3 pro'}
def strip_brand(name):
    return re.sub(r'^DJI\s+','',re.sub(r'\s+',' ',name).strip(),flags=re.I)
def norm(name):
    return unicodedata.normalize('NFKC',strip_brand(name)).casefold()
def aircraft_type(name):
    n=norm(name)
    if n.startswith(('neo','avata','flip')) or n=='fpv': return 'protegido'
    if n.startswith(('mini','mavic mini','lito','spark')): return 'compacto'
    if n.startswith(('matrice','agras','flycart','inspire')) or any(x in n for x in ('enterprise','thermal','multispectral','3m','rtk')): return 'profesional'
    return 'cámara'
class Anchors(HTMLParser):
    def __init__(self): super().__init__(convert_charrefs=True); self.links=[]; self.cur=None; self.skip=False
    def handle_starttag(self,tag,attrs):
        if tag in ('script','style'): self.skip=True
        if tag=='a' and not self.skip:
            self.cur=[dict(attrs).get('href',''),[],dict(attrs).get('aria-label','')]
    def handle_endtag(self,tag):
        if tag in ('script','style'): self.skip=False
        if tag=='a' and self.cur:
            self.links.append((self.cur[0],''.join(self.cur[1]) or self.cur[2]));self.cur=None
    def handle_data(self,data):
        if self.cur and not self.skip:self.cur[1].append(data)
def official(url):
    u=urlsplit(url)
    return u.scheme=='https' and u.hostname in HOSTS and not u.username and not u.password and not u.port
def fetch(url):
    req=Request(url,headers={'User-Agent':'DCB-DroneCatalogue/1.0 (official-index check)','Accept':'text/html','Accept-Language':'es-ES,es;q=0.9,en;q=0.8'})
    with urlopen(req,timeout=22) as r:
        if not official(r.geturl()):raise ValueError('Redirección fuera de DJI')
        return r.read(8_000_000).decode('utf-8','replace')
def candidate(href,label,page):
    name=strip_brand(label)
    if not name or len(name)>60 or not PATTERN.fullmatch(name) or BAD.search(name) or norm(name) in ALIASES:return None
    absolute=urljoin(page,href)
    if not official(absolute):return None
    parts=urlsplit(absolute)
    path=re.sub(r'^/(?:es|uk|de|fr|it|us|en)/','/',parts.path.rstrip('/'))
    rawpath=path.casefold()
    # Do not mistake external stores, support categories, series, news, or payloads for aircraft.
    if parts.hostname in {'www.dji.com','dji.com'}:
        ok=bool(re.fullmatch(r'/downloads/products/[a-z0-9.-]+',rawpath) or re.fullmatch(r'/(?:dji-)?(?:mavic|mini|air|neo|lito|avata|flip|inspire|phantom|flycart|fpv|spark)[a-z0-9.-]*',rawpath))
    elif parts.hostname=='enterprise.dji.com':
        ok=bool(re.fullmatch(r'/(?:matrice|mavic)[a-z0-9-]+',rawpath))
    else:
        ok=bool(re.fullmatch(r'/t\d+[a-z]*|/mavic-3-m',rawpath))
    if not ok:return None
    url=urlunsplit((parts.scheme,parts.netloc,parts.path,'',''))
    return (name,url)
def source_candidates(page,html):
    parser=Anchors();parser.feed(html)
    return sorted(set(x for href,label in parser.links if (x:=candidate(href,label,page))))
def models():
    return json.loads(subprocess.check_output(['node','-e','global.window={};require('+json.dumps(str(DATA))+');console.log(JSON.stringify(window.DCB_MODELOS))'],text=True))
def check():
    known=models()
    names={norm(m['modelo']) for m in known if m['marca']=='DJI'}
    # Also recognise source aliases and variants (Mavic 3E / 3T).
    names.update({'mavic 3e','mavic 3t','mavic 3 enterprise','mavic 3 thermal','mavic 3 multispectral','mavic 3m','phantom 3 pro','mini 4k | mini 2 se','matrice 30t','matrice 30','fc100','flycart 100'})
    rows=[]; errors=[]; counts={}
    for source,url in SOURCES.items():
        try:
            found=source_candidates(url,fetch(url))
            if len(found)<3:raise ValueError('índice insuficiente, no se presupone que el catálogo esté vacío')
            counts[source]=len(found)
            for name,link in found:
                key=norm(name)
                if key in names:continue
                # A verified manufacturer aircraft name and link, not a fully reviewed technical data sheet.
                rows.append(['DJI',name,aircraft_type(name),None,None,None,UNKNOWN,UNKNOWN,'Ver etiqueta',link,link,UNKNOWN,'Modelo detectado en el índice oficial de DJI. Consulta su documentación para confirmar características, disponibilidad y marcado. Ficha en incorporación técnica.'])
                names.add(key)
        except Exception as e:errors.append(source+': '+str(e)[:160])
    # Stop on unexpected volume or malformed data rather than publish a widespread false update.
    if len(rows)>20:raise RuntimeError('Demasiados modelos nuevos de una vez; comprobar cambios de formato DJI.')
    if rows:
        old=DATA.read_text()
        assert old.count('\n  ];')==1
        tail=',\n'+',\n'.join('    '+json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)
        DATA.write_text(old.replace('\n  ];',tail+'\n  ];'))
        after=models(); assert len(after)==len(known)+len(rows)
        subprocess.run(['python3',str(BASE/'regenerar-indice.py')],check=True)
    date=datetime.datetime.now(datetime.timezone.utc).date().isoformat()
    state=json.loads(STATE.read_text()) if STATE.exists() else {}
    newstate={**state,'lastCheck':date,'sources':counts,'errors':errors}
    if not errors:newstate['lastCompleteCheck']=date
    if rows:newstate['updatedAt']=date
    if not state.get('updatedAt'):newstate['updatedAt']=date
    STATE.write_text(json.dumps(newstate,ensure_ascii=False,indent=2)+'\n')
    print('DJI: ',len(rows),'incorporaciones; ',len(errors),'fuentes pendientes.',counts)
    for row in rows:print('Nuevo modelo:',row[1])
    for err in errors:print('Fuente no disponible:',err)
def selftest():
    html='<a href="/es/downloads/products/avata-360">DJI Avata 360</a><a href="/downloads/products/mini-6-pro">DJI Mini 6 Pro</a><a href="https://evil.test/downloads/products/mini-7">DJI Mini 7</a><a href="/downloads/products/mini-4-pro-battery">DJI Mini 4 Pro Battery</a><a href="/downloads/products/air-4-series">DJI Air 4 Series</a>'
    found=source_candidates('https://www.dji.com/es/downloads',html)
    assert [x[0] for x in found]==['Avata 360','Mini 6 Pro']
    assert candidate('/t55','DJI AGRAS T55','https://ag.dji.com/')==('AGRAS T55','https://ag.dji.com/t55')
    assert candidate('/matrice-5t','DJI Matrice 5T','https://enterprise.dji.com/')
    assert not candidate('/dock-4','DJI Dock 4','https://enterprise.dji.com/')
    assert not candidate('/mavic-3-enterprise','Mavic 3 Enterprise Series','https://enterprise.dji.com/')
    m=models(); assert len(m)==len(set((d['marca'],norm(d['modelo'])) for d in m))
    print('PASS: detección de aeronaves, rechazo de accesorios, series y dominios ajenos, catálogo sin duplicados.')
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--test',action='store_true');opt=a.parse_args()
    selftest() if opt.test else check()
