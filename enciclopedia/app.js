(() => {
  "use strict";
  const models=window.DCB_MODELOS||[];
  const byId=new Map(models.map(d=>[d.id,d]));
  const $=id=>document.getElementById(id);
  const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a;};
  const link=(text,url,cls)=>{const a=el("a",cls,text);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;};
  const normal=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  const unknown="Consultar fabricante";
  const number=v=>v==null?unknown:Number(v).toLocaleString("es-ES",{maximumFractionDigits:2});
  const mass=d=>(d.peso==null?Infinity:(Number.parseFloat(d.peso.replace("<","").replace(",","."))||Infinity));
  const time=d=>d.min==null?unknown:number(d.min)+" min";
  const wind=d=>d.viento==null?unknown:number(d.viento)+" m/s (≈ "+number(Math.round(d.viento*3.6))+" km/h)";
  const fullName=d=>d.marca+" "+d.modelo;
  const typeNames={"compacto":"Compacto","cámara":"Cámara aérea","protegido":"Protegido / FPV comercial","profesional":"Profesional"};
  const compare=["","",""];
  const formatWeight=d=>d.peso==null?unknown:d.peso+" g";
  const sortNames=(a,b)=>(a.marca==="DJI"?0:1)-(b.marca==="DJI"?0:1)||fullName(a).localeCompare(fullName(b),"es",{numeric:true});
  const photoIndex=window.DCB_FOTOS||{};
  const photoPaths=new Map(),photoHashes=new Map();
  for(const p of Object.values(photoIndex)){if(p?.archivo)photoPaths.set(p.archivo,(photoPaths.get(p.archivo)||0)+1);if(p?.sha256)photoHashes.set(p.sha256,(photoHashes.get(p.sha256)||0)+1);}
  function thumbnail(d,compact=false){
    const wrapper=el("div","photo-wrap"+(compact?" photo-compact":"")),n=el("div","thumbnail");
    const p=photoIndex[d.id];
    const pending=()=>{
      if(compact){wrapper.hidden=true;return;}
      n.className="thumbnail photo-pending";
      const title=el("strong",null,"Fotografía pendiente de verificar");
      n.replaceChildren(title,el("span",null,fullName(d)),link("Ver imágenes del fabricante",d.fuente,"photo-official"));
    };
    wrapper.append(n);
    if(!p||p.modelo!==fullName(d)||!p.archivo||!p.fuente||!p.autor||!p.licencia||!p.licenciaUrl||!p.sha256||photoPaths.get(p.archivo)!==1||photoHashes.get(p.sha256)!==1){if(compact)return null;pending();return wrapper;}
    const picture=el("img","model-photo");
    picture.alt="Fotografía de "+fullName(d);picture.loading="lazy";picture.decoding="async";picture.src=p.archivo;
    const credit=el("div","photo-credit");
    credit.append(link(p.autor,p.fuente), " · ",link(p.licencia,p.licenciaUrl)," · Imagen redimensionada");
    picture.addEventListener("error",()=>{pending();credit.hidden=true;});
    n.append(picture);wrapper.append(credit);
    return wrapper;
  }
  function button(label,cls,fn){const b=el("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;}
  function addOption(s,value,label){const o=el("option",null,label);o.value=value;s.append(o);}
  [...new Set(models.map(d=>d.marca))].sort().forEach(b=>addOption($("brand"),b,b));
  ["cmp1","cmp2","cmp3"].forEach((id,i)=>{
    const s=$(id);[...models].sort(sortNames).forEach(d=>addOption(s,d.id,fullName(d)));
    s.addEventListener("change",()=>{const v=s.value;if(v){const existing=compare.indexOf(v);if(existing!==-1&&existing!==i)compare[existing]="";}compare[i]=v;updateCompare();renderCatalog();});
  });
  const criteria=[["Marca",d=>d.marca],["Modelo",d=>d.modelo],["Tipo",d=>typeNames[d.tipo]],["Peso publicado",formatWeight],["Vuelo máximo",time],["Resistencia al viento",wind],["Cámara",d=>d.camara],["Vídeo",d=>d.video],["Clase orientativa",d=>d.clase],["Aplicación indicada",d=>d.app],["Observaciones",d=>d.nota]];
  let lastDetailTrigger=null;
  let brokenLinks=new Set();
  const makers={"DJI":"https://www.dji.com/downloads","Autel":"https://www.autelrobotics.com/","Potensic":"https://www.potensic.com/downloads.html","HOVERAir":"https://hoverair.com/pages/x1-support"};
  function productLink(label,url,d,cls){
    if(brokenLinks.has(url))return link(label+" · portal del fabricante",makers[d.marca],cls);
    return link(label,url,cls);
  }
  function showDetail(d,trigger){
    lastDetailTrigger=trigger;
    $("detail-title").textContent=fullName(d);
    const c=$("detail-content");c.replaceChildren();
    const top=el("div","detail-top"),info=el("div");
    top.append(thumbnail(d),info);
    info.append(el("p","meta",typeNames[d.tipo]+" · "+(d.peso==null&&d.min==null?"Documentación oficial":"Datos del fabricante")),el("p",null,d.nota),el("p","note","La clase orientativa no sustituye la etiqueta física."));
    c.append(top);
    const dl=el("dl","detail-spec");criteria.slice(2,10).forEach(([k,f])=>dl.append(el("dt",null,k),el("dd",null,f(d))));c.append(dl);
    const actions=el("div","detail-actions");
    actions.append(productLink("Ficha e imágenes oficiales",d.fuente,d,"action blue"),productLink("Manuales y descargas",d.manual,d,"secondary"));c.append(actions);
    c.append(el("p","detail-note","Los centros oficiales contienen las guías, actualizaciones, mandos, baterías y aplicaciones compatibles según modelo y versión. No descargamos ni almacenamos software ni manuales."));
    const nav=el("div","detail-actions");
    nav.append(button(compare.includes(d.id)?"Quitar del comparador":"Añadir al comparador","secondary",()=>{toggleCompare(d.id);showDetail(d,trigger);}),button("Consultar normativa","action blue",()=>{closeDetail();$("normativa").scrollIntoView();$("law-class").focus();}));
    c.append(nav);
    const dialog=$("detail");
    if(!dialog.open){if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");}
  }
  function closeDetail(){const d=$("detail");if(typeof d.close==="function")d.close();else d.removeAttribute("open");}
  $("close-detail").addEventListener("click",closeDetail);
  $("detail").addEventListener("close",()=>{if(lastDetailTrigger?.isConnected)lastDetailTrigger.focus();});
  $("detail").addEventListener("click",e=>{if(e.target===$("detail")){const r=$("detail").getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDetail();}});
  const pageSize=8;
  let resultPage=0;
  let lastSearchKey="";
  const queryText=s=>normal(s).replace(/\bavatar(?=\b|\d)/g,"avata");
  const compactText=s=>queryText(s).replace(/[^a-z0-9]/g,"");
  const searchRank=(d,q)=>{
    const m=compactText(d.modelo),full=compactText(fullName(d)),key=compactText(q);
    if(!key)return 0;
    if(m===key||full===key)return 0;
    if(m.startsWith(key)||full.startsWith(key))return 1;
    return 2;
  };
  function renderCatalog(){
    const q=queryText($("search").value);
    const tokens=q.split(/\s+/).filter(Boolean);
    const brand=$("brand").value,type=$("type").value,order=$("sort").value;
    const searchKey=JSON.stringify([q,brand,type,order]);
    if(lastSearchKey!==searchKey){resultPage=0;lastSearchKey=searchKey;}
    const g=$("grid"),pages=$("results-pages"),results=$("search-results");
    g.replaceChildren();pages.replaceChildren();pages.hidden=true;
    $("catalog-summary").textContent=models.length+" modelos disponibles · "+models.filter(d=>d.marca==="DJI").length+" DJI";
    $("reset").hidden=!(q||brand||type||order!=="name");
    $("results-note").hidden=true;
    $("catalog-help").hidden=true;
    // Keep the search screen empty until the visitor expresses search intent.
    const active=compactText(q).length>=2||!!brand||!!type;
    results.hidden=!active;
    if(!active){$("count").textContent="";if(q)$("catalog-summary").textContent="Escribe al menos dos caracteres para buscar.";return;}
    const key=compactText(q);
    let list=models.filter(d=>(!brand||d.marca===brand)&&(!type||d.tipo===type)&&(!key||compactText(fullName(d)).includes(key)||tokens.every(t=>compactText(fullName(d)).includes(compactText(t)))));
    if(order==="weight")list.sort((a,b)=>mass(a)-mass(b)||sortNames(a,b));
    else if(order==="flight")list.sort((a,b)=>(b.min??-1)-(a.min??-1)||sortNames(a,b));
    else list.sort((a,b)=>searchRank(a,q)-searchRank(b,q)||sortNames(a,b));
    if(!list.length){$("catalog-help").hidden=false;$("count").textContent="Sin coincidencias";g.append(el("div","empty","Prueba con el nombre del modelo, la marca o menos palabras."));return;}
    const totalPages=Math.ceil(list.length/pageSize);
    resultPage=Math.max(0,Math.min(resultPage,totalPages-1));
    const first=resultPage*pageSize,end=Math.min(first+pageSize,list.length);
    $("count").textContent=list.length===1?"1 resultado":list.length+" resultados"+(totalPages>1?" · "+(first+1)+"–"+end:"");
    $("results-note").hidden=false;
    const fragment=document.createDocumentFragment();
    for(const d of list.slice(first,end)){
      const card=el("article","drone-card"),body=el("div","card-main");
      const photo=thumbnail(d,true);
      if(photo)card.append(photo);
      card.append(body);
      body.append(el("p","brand-name",d.marca.toUpperCase()+" · "+typeNames[d.tipo]),el("h3",null,d.modelo));
      const specs=el("p","search-specs",[d.peso==null?null:formatWeight(d),d.min==null?null:time(d),"Clase: "+d.clase].filter(Boolean).join(" · "));
      body.append(specs);
      const actions=el("div","card-actions");
      const open=button("Ver ficha","action blue",()=>showDetail(d,open));open.setAttribute("aria-label","Ver ficha de "+fullName(d));
      const chosen=compare.includes(d.id);
      const cmp=button(chosen?"✓ Añadido":"Comparar","secondary"+(chosen?" selected":""),()=>toggleCompare(d.id));cmp.setAttribute("aria-pressed",String(chosen));cmp.setAttribute("aria-label",(chosen?"Quitar ":"Comparar ")+fullName(d));if(!chosen&&compare.every(Boolean))cmp.disabled=true;
      actions.append(open,cmp);body.append(actions);fragment.append(card);
    }
    g.append(fragment);
    if(totalPages>1){
      const navigate=step=>{resultPage+=step;renderCatalog();$("count").focus();};
      const prev=button("Anterior","secondary",()=>navigate(-1)),next=button("Siguiente","secondary",()=>navigate(1));
      prev.disabled=resultPage===0;next.disabled=resultPage===totalPages-1;
      pages.append(prev,el("span","page-info","Página "+(resultPage+1)+" de "+totalPages),next);
      pages.hidden=false;
    }
  }
  function toggleCompare(id){
    const i=compare.indexOf(id);
    if(i!==-1)compare[i]="";else {const j=compare.indexOf("");if(j===-1){$("compare-status").textContent="Máximo tres modelos. Quita uno primero.";return;}compare[j]=id;}
    updateCompare();renderCatalog();
  }
  function updateCompare(){
    ["cmp1","cmp2","cmp3"].forEach((id,i)=>{$(id).value=compare[i];for(const o of $(id).options)o.disabled=!!o.value&&compare.includes(o.value)&&o.value!==compare[i];});
    const selected=compare.filter(Boolean).map(id=>byId.get(id));$("compare-status").textContent=selected.length+" de 3 modelos seleccionados";
    const result=$("compare-result");result.replaceChildren();
    if(selected.length<2){result.append(el("p","comparison-note","Selecciona al menos dos drones para mostrar las características lado a lado."));return;}
    const table=el("div","compare-grid");table.style.gridTemplateColumns="minmax(0, .85fr) repeat("+selected.length+", minmax(0,1fr))";table.setAttribute("role","table");table.setAttribute("aria-label","Comparación de características");
    // All comparable rows have the same columns and units; data stays within the browser.
    const addRow=(name,values,heading=false)=>{const row=el("div");row.style.display="contents";row.setAttribute("role","row");const cell=el("div",heading?"head":"property",name);cell.setAttribute("role",heading?"columnheader":"rowheader");row.append(cell);values.forEach(v=>{const x=el("div",heading?"head":null);x.setAttribute("role",heading?"columnheader":"cell");if(v instanceof Node)x.append(v);else x.textContent=v;row.append(x);});table.append(row);};
    addRow("Característica",selected.map(fullName),true);
    criteria.slice(2).forEach(([label,fn])=>addRow(label,selected.map(fn)));
    addRow("Documentación",selected.map(d=>productLink("Fabricante",d.fuente,d)));
    result.append(table);
  }
  $("clear-compare").addEventListener("click",()=>{compare.fill("");updateCompare();renderCatalog();});
  ["search","brand","type","sort"].forEach(id=>$(id).addEventListener(id==="search"?"input":"change",renderCatalog));
  $("catalog-search").addEventListener("submit",e=>{e.preventDefault();renderCatalog();if(!$("search-results").hidden)$("count").focus();else $("search").focus();});
  $("reset").addEventListener("click",()=>{$("search").value="";$("brand").value="";$("type").value="";$("sort").value="name";renderCatalog();$("search").focus();});
  // Shared normative snapshot; no personalized information is collected or persisted.
  const REVIEW="2026-12-30";
  const expires=new Date(REVIEW+"T00:00:00Z").getTime()+180*864e5;
  let changed=false,monitorNote="";
  const official=()=>{
    const p=el("p");p.append("Comprueba los requisitos vigentes en ",link("AESA","https://www.seguridadaerea.gob.es/ambitos/drones/operaciones-uas-drones/operaciones-con-uas-drones---categoria-abierta-subcategorias-a1-a2-y-a3")," y las restricciones del lugar en ",link("ENAIRE Drones","https://drones.enaire.es/"),".");return p;
  };
  const hints={
    C0:["A1, si se cumplen todos los requisitos de categoría abierta.","Formación: familiarización con el manual; confirma las condiciones y excepciones vigentes.","Registro: comprueba si el equipo tiene cámara/sensor de datos personales, masa u otros supuestos aplicables.","Seguro: consulta la excepción aplicable a A1 en España."],
    C1:["A1, si se cumplen todos los requisitos de categoría abierta.","Formación: certificado A1/A3.","Registro del operador e identificación remota según normativa y configuración.","Seguro: consulta la excepción aplicable a A1 en España."],
    C2:["A2 o A3, según la operación y distancias exigibles.","A2: A1/A3, autoformación práctica y examen A2. A3: certificado A1/A3.","Registro del operador e identificación remota conforme a las obligaciones aplicables.","Seguro: en España, obligatorio en A2; revisa la excepción de A3 si la MTOM es inferior a 20 kg."],
    C3:["A3, si se cumplen todos los requisitos de categoría abierta.","Certificado A1/A3; registro e identificación remota conforme a normativa.","Consulta el seguro aplicable: la excepción de A3 depende de que la MTOM sea inferior a 20 kg."],
    C4:["A3, si se cumplen todos los requisitos de categoría abierta.","Certificado A1/A3 y registro de operador según corresponda.","Consulta el seguro aplicable: la excepción de A3 depende de que la MTOM sea inferior a 20 kg."],
    C5:["Marcado relacionado con escenarios estándar de categoría específica. No deduzcas que puedes operar en abierta.","Consulta requisitos de categoría específica y las declaraciones o autorizaciones en AESA."],
    C6:["Marcado relacionado con escenarios estándar de categoría específica. No deduzcas que puedes operar en abierta.","Consulta requisitos de categoría específica y las declaraciones o autorizaciones en AESA."]
  };
  function renderLaw(){
    const c=$("law-class").value,r=$("law-result"),stale=Date.now()>=expires||Date.now()<new Date(REVIEW+"T00:00:00Z").getTime()-864e5||changed;
    $("legacy-fields").hidden=c!=="legacy";
    $("law-freshness").textContent=stale?"La referencia normativa del 30/12/2026 necesita revisión. Por prudencia no se calculan requisitos; consulta las fuentes oficiales vigentes.":"Referencia revisada el 30/12/2026. La normativa y las restricciones pueden cambiar; verifica siempre las fuentes oficiales."+monitorNote;
    r.replaceChildren();
    if(stale){r.append(official());return;}
    if(!c){r.append(el("p",null,"Selecciona la clase que aparece físicamente en tu dron. Si no tiene marcado, elige esa opción."),official());return;}
    let v=hints[c];
    if(c==="legacy"){
      const date=$("legacy-date").value,w=$("legacy-weight").value;
      if(date==="yes"&&w==="light")v=["La vía de aeronaves sin clase introducidas en el mercado antes del 1/1/2024 puede permitir A1 con masa menor de 250 g, incluida la carga.","Comprueba manual, registro, cámara y otros requisitos aplicables en AESA."];
      else if(date==="yes"&&w==="medium")v=["La vía de aeronaves sin clase introducidas en el mercado antes del 1/1/2024 puede permitir A3 por debajo de 25 kg, incluida la carga.","Comprueba formación A1/A3, registro y seguro según MTOM, además de todas las restricciones de A3."];
      else v=["No se puede determinar una vía de categoría abierta con estos datos. No asumas que se permite volar; consulta AESA."];
    }
    r.append(el("h4",null,"Orientación general (no autorización)"));const ul=el("ul");v.forEach(x=>ul.append(el("li",null,x)));r.append(ul,official());
  }
  ["law-class","legacy-date","legacy-weight"].forEach(id=>$(id).addEventListener("change",renderLaw));
  renderCatalog();updateCompare();renderLaw();
  // Catalog date and transparent updater status; only same-origin static data.
  fetch("enciclopedia/estado-dji.json",{cache:"no-cache"}).then(r=>r.ok?r.json():Promise.reject()).then(s=>{
    const f=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d.split("-").reverse().join("/"):"";
    if(f(s.updatedAt))$("catalogue-date").textContent=f(s.updatedAt);
    const status=$("dji-sync-status");
    const fresh=s.lastCheck&&Date.now()-Date.parse(s.lastCheck)<3*864e5;
    status.textContent=f(s.lastCheck)?("Último control DJI: "+f(s.lastCheck)+". "+(!fresh?"El control no está reciente. ":s.errors?.length?"Alguna fuente no se pudo leer; no se eliminan fichas. ":"")+"Consulta DJI para confirmar novedades y disponibilidad."):"Actualización diaria programada; pendiente de la primera comprobación automática.";
  }).catch(()=>{const status=$("dji-sync-status");if(status)status.textContent="No se pudo consultar el estado de actualizaciones; consulta DJI para confirmar novedades.";});
  // Same-origin status file. The app works even if monitoring stops or the file is absent.
  fetch("enciclopedia/estado-normativa.json",{cache:"no-cache"}).then(r=>r.ok?r.json():Promise.reject()).then(s=>{
    if(s.reviewRequired===true)changed=true;
    if(Array.isArray(s.brokenLinks))brokenLinks=new Set(s.brokenLinks);
    if(s.checkFailures?.length)monitorNote=" Alguna fuente no se pudo comprobar automáticamente." ;
    if(s.lastCheck){const days=(Date.now()-Date.parse(s.lastCheck))/864e5;if(days>65||days<0)monitorNote=" El control automatizado no está reciente.";else monitorNote+=" Último control técnico de fuentes: "+s.lastCheck.slice(0,10)+" (no certifica vigencia legal).";}
    updateCompare();renderLaw();
  }).catch(()=>{monitorNote=" El control técnico no está disponible.";renderLaw();});
})();
