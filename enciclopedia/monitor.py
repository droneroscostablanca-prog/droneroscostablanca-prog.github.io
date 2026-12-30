#!/usr/bin/env python3
"""Control técnico mensual; solo guarda fechas, huellas y enlaces con 404/410.
No cambia fichas ni interpreta cambios legales. Si una fuente cambia mantiene
la señal de revisión hasta que se compruebe el cambio. Sin claves ni servicios extra."""
import concurrent.futures
import datetime as dt
import hashlib
import html.parser
import json
import pathlib
import re
import subprocess
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

BASE = pathlib.Path(__file__).resolve().parent
STATE = BASE / "estado-normativa.json"
NOW = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
HEADERS = {"User-Agent": "DCB-Enciclopedia/1.0 (control de enlaces oficiales; contacto info@droneroscostablanca.org)"}
BOE = "https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2024-11377/metadatos"
SOURCES = {
    "AESA categoria abierta": "https://www.seguridadaerea.gob.es/ambitos/drones/operaciones-uas-drones/operaciones-con-uas-drones---categoria-abierta-subcategorias-a1-a2-y-a3",
    "EASA normativa UAS": "https://www.easa.europa.eu/en/regulations/unmanned-aircraft-systems-uas",
    "EASA reglas de acceso facil": "https://www.easa.europa.eu/en/document-library/easy-access-rules/easy-access-rules-unmanned-aircraft-systems",
}
def get(url, maximum=3_000_000, accept="text/html,application/xhtml+xml"):
    with urllib.request.urlopen(urllib.request.Request(url,headers={**HEADERS,"Accept":accept}),timeout=14) as r:
        content=r.read(maximum+1)
        if len(content)>maximum: raise ValueError("respuesta superior al límite")
        return content

class MainText(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.parts=[]; self.all_parts=[]; self.skip=0; self.active=0; self.seen_main=False
    def handle_starttag(self,tag,attrs):
        if tag in {"script","style","nav","footer","header","noscript"}: self.skip+=1
        if tag in {"main","article"}: self.active+=1; self.seen_main=True
    def handle_endtag(self,tag):
        if tag in {"script","style","nav","footer","header","noscript"}: self.skip=max(0,self.skip-1)
        if tag in {"main","article"}: self.active=max(0,self.active-1)
    def handle_data(self,data):
        if not self.skip:
            self.all_parts.append(data)
            if self.active: self.parts.append(data)
def digest(url):
    raw=get(url); parser=MainText(); parser.feed(raw.decode("utf-8","replace"))
    text=re.sub(r"\s+"," "," ".join(parser.parts)).strip()
    if len(text)<1800:
        broad=re.sub(r"\s+"," "," ".join(parser.all_parts)).strip()
        if len(broad)>1800 and ((("2019/947" in broad or "2019/945" in broad) and "unmanned" in broad.lower()) or ("517/2024" in broad and "Artículo 8" in broad)):
            text=broad
        else: raise ValueError("contenido principal insuficiente (posible redirección o bloqueo)")
    return hashlib.sha256(text.encode()).hexdigest()

def head(url):
    try:
        req=urllib.request.Request(url,headers=HEADERS,method="HEAD")
        with urllib.request.urlopen(req,timeout=10) as r: return None
    except urllib.error.HTTPError as e:
        if e.code not in {404,410}: return None
        # Some servers answer HEAD differently from GET; double-check without downloading the document.
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={**HEADERS,"Range":"bytes=0-256"}),timeout=10): return None
        except urllib.error.HTTPError as actual:
            if actual.code in {404,410}: return url
        except Exception: return None
    except Exception: return None
def check():
    state=json.loads(STATE.read_text())
    old=state.get("fingerprints",{})
    current=dict(old)
    errors=[]
    required=bool(state.get("reviewRequired"))
    try:
        raw=get(BOE,accept="application/xml")
        root=ET.fromstring(raw)
        version=next((x.text for x in root.iter() if x.tag.split("}")[-1]=="fecha_actualizacion"),None)
        if not version or not re.fullmatch(r"\d{8}T\d{6}Z",version): raise ValueError("metadato de fecha no reconocido")
        if version[:8] > state["reviewedAt"].replace("-","") or (old.get("BOE") and old["BOE"]!=version): required=True
        current["BOE"]=version
    except Exception as e:
        try:
            value=digest("https://www.boe.es/buscar/act.php?id=BOE-A-2024-11377")
            if old.get("BOE texto HTML") and old["BOE texto HTML"]!=value: required=True
            current["BOE texto HTML"]=value
        except Exception as fallback: errors.append("BOE: "+str(e)[:55]+"; HTML: "+str(fallback)[:45])
    for name,url in SOURCES.items():
        try:
            value=digest(url)
            if old.get(name) and old[name]!=value: required=True
            current[name]=value
        except Exception as e: errors.append(name+": "+str(e)[:100])
    # Solo enlaces ya incluidos; no rastrea otras webs ni recopila contenido.
    js="global.window={};require("+json.dumps(str(BASE/"datos.js"))+");console.log(JSON.stringify(window.DCB_MODELOS.flatMap(x=>[x.fuente,x.manual])))"
    links=json.loads(subprocess.check_output(["node","-e",js],text=True))
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        broken=sorted(x for x in pool.map(head,sorted(set(links))) if x)
    state.update(lastCheck=NOW,reviewRequired=required,fingerprints=current,checkFailures=errors,brokenLinks=broken)
    STATE.write_text(json.dumps(state,ensure_ascii=False,indent=2)+"\n")
    print("Control técnico terminado. Fuentes pendientes:",len(errors),"Enlaces 404/410:",len(broken),"Revisión normativa:",required)
if __name__=="__main__": check()
