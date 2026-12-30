/* DCB · selección editorial de datos técnicos del fabricante.
 * Las clases son orientativas: no sustituyen la etiqueta física ni la declaración UE.
 * Valores máximos de fabricante, batería estándar salvo indicación. Sin scraping ni API en el navegador. */
(() => {
  "use strict";
  const DJI = "https://www.dji.com/";
  const DJID = "https://www.dji.com/downloads";
  const POT = "https://www.potensic.com/";
  const AUT = "https://www.autelrobotics.com/";
  const EN = "https://enterprise.dji.com/";
  const rows = [
    // marca, modelo, tipo visual, peso publicado, min máx., viento m/s, cámara, vídeo, clases declaradas/variantes, fuente, docs, app, observación
    ["DJI","Neo","protegido","135",18,8,"12 MP · 1/2″","4K/30","C0",DJI+"neo/specs",DJI+"neo/downloads","DJI Fly","Peso aproximado; con protectores la duración publicada es menor."],
    ["DJI","Neo 2","protegido","151",19,null,"Consultar fabricante","4K/60","Ver etiqueta","https://store.dji.com/es/product/dji-neo-2-motion-fly-more-combo",DJID,"DJI Fly","La configuración y los accesorios pueden alterar el peso."],
    ["DJI","Mini 4K","compacto","246",31,10.7,"12 MP · 1/2,3″","4K/30","C0",DJI+"mini-2-se/specs",DJID,"DJI Fly","La ficha oficial comparte características con Mini 2 SE; distingue la resolución de vídeo."],
    ["DJI","Mini 2 SE","compacto","246",31,10.7,"12 MP · 1/2,3″","2,7K/30","C0 / verificar unidad",DJI+"mini-2-se/specs",DJI+"mini-2-se/downloads","DJI Fly","Confirma el marcado y la configuración de tu unidad."],
    ["DJI","Mini 3","compacto","248",38,10.7,"48 MP · 1/1,3″","4K/30","C0 / verificar unidad",DJI+"mini-3/specs",DJI+"mini-3/downloads","DJI Fly","Batería estándar. La batería Plus cambia el peso y no debe asumirse la misma clase."],
    ["DJI","Mini 3 Pro","compacto","<249",34,10.7,"48 MP · 1/1,3″","4K/60","Ver etiqueta",DJI+"mini-3-pro/specs",DJI+"mini-3-pro/downloads","DJI Fly","La cifra corresponde a la batería estándar; existen configuraciones diferentes."],
    ["DJI","Mini 4 Pro","compacto","<249",34,10.7,"48 MP · 1/1,3″","4K/100 (cámara lenta)","C0 / C1",DJI+"mini-4-pro/specs",DJI+"mini-4-pro/downloads","DJI Fly","Existen versiones con diferente marcado. Comprueba etiqueta, batería y declaración UE."],
    ["DJI","Mini 5 Pro","compacto","249,9 aprox.",36,12,"1″ · consultar resolución","4K","C0 / C1", "https://www.dji.com/uk/mini-5-pro/specs?set_region=GB",DJID,"DJI Fly","El fabricante declara tolerancia de masa y configuraciones C0/C1 diferentes. Dato con batería estándar."],
    ["DJI","Flip","protegido","<249",31,10.7,"1/1,3″ · consultar resolución","4K/100 (cámara lenta)","C0",DJI+"flip/specs",DJI+"flip/downloads","DJI Fly","Protecciones de hélices integradas; comprueba el manual."],
    ["DJI","Mavic Mini","compacto","249",30,null,"12 MP","2,7K","Ver etiqueta",DJI+"mavic-mini/specs",DJID,"DJI Fly","Modelo anterior: comprueba la puesta en el mercado y el régimen aplicable a la unidad."],
    ["DJI","Mini 2","compacto","<249",31,null,"12 MP","4K/30","Ver etiqueta",DJI+"mini-2/specs",DJID,"DJI Fly","Consulta el soporte oficial, incluida la batería compatible."],
    ["DJI","Mavic Air 2","cámara","570",34,null,"48 MP · 1/2″","4K/60","Ver etiqueta",DJI+"mavic-air-2/downloads",DJI+"mavic-air-2/downloads","DJI Fly","No deduzcas la categoría solo del nombre ni del año de lanzamiento."],
    ["DJI","Air 2S","cámara","595",31,null,"20 MP · 1″","5,4K","Ver etiqueta",DJI+"air-2s/specs?pbc=BCQ9HQ1u&pm=custom",DJID,"DJI Fly","Comprueba si la unidad concreta tiene marcado de clase válido."],
    ["DJI","Air 3","cámara","720",46,12,"2 × 48 MP · 1/1,3″","4K","C1",DJI+"air-3/specs",DJI+"air-3/downloads","DJI Fly","Doble cámara: gran angular y tele medio."],
    ["DJI","Air 3S","cámara","724",45,12,"50 MP (1″) + 48 MP","4K","C1",DJI+"air-3s/specs",DJI+"air-3s/downloads","DJI Fly","La cámara principal cuenta con sensor de una pulgada."],
    ["DJI","Mavic 3","cámara","895",46,null,"Consultar fabricante","Consultar fabricante","Ver etiqueta",DJI+"mavic-3/downloads",DJI+"mavic-3/downloads","DJI Fly","Versión estándar, no la Cine; el marcado puede variar por unidad."],
    ["DJI","Mavic 3 Classic","cámara","895",46,12,"20 MP · 4/3″","5,1K/50","C1",DJI+"mavic-3-classic/specs",DJI+"mavic-3-classic/downloads","DJI Fly","Cámara principal 4/3; comprueba certificación física."],
    ["DJI","Mavic 3 Pro","cámara","958",43,null,"20 + 48 + 12 MP","Consultar fabricante","C2",DJI+"mavic-3-pro/specs",DJI+"mavic-3-pro/downloads","DJI Fly","No confundir con Cine (963 g según ficha oficial)."],
    ["DJI","Mavic 4 Pro","cámara","1063 aprox.",51,null,"100 MP · principal 4/3″","6K/60","Ver etiqueta","https://www.dji.com/uk/mavic-4-pro/specs?set_region=GB&site=brandsite",DJID,"DJI Fly","Cifras de fabricante para configuración estándar; triple cámara."],
    ["DJI","Avata 2","protegido","377",23,10.7,"12 MP · 1/1,3″","4K/100 (cámara lenta)","C1",DJI+"avata-2/specs",DJI+"avata-2/downloads","DJI Fly","FPV comercial. Consulta los requisitos aplicables al uso de gafas y observador."],
    ["DJI","Mavic 2 Pro","cámara","907",31,null,"20 MP · 1″","4K/30","Ver etiqueta",DJI+"mavic-2/info?redirect_info=true",DJID,"DJI GO 4","Consulta el régimen sin clase y la puesta en mercado si corresponde."],
    ["DJI","Mavic 2 Enterprise Dual","profesional","899",31,null,"Visible + térmica","Consultar fabricante","Ver etiqueta",DJI+"mavic-2-enterprise?from=dap_unique&pbc=qCg1DB1v&pm=custom",DJI+"downloads/products/mavic-2-enterprise","DJI Pilot","Masa sin accesorios; MTOM 1100 g. No confundir con Advanced."],
    ["DJI","Mavic 2 Enterprise Zoom","profesional","905",31,null,"Cámara con zoom","Consultar fabricante","Ver etiqueta",DJI+"mavic-2-enterprise?from=dap_unique&pbc=qCg1DB1v&pm=custom",DJI+"downloads/products/mavic-2-enterprise","DJI Pilot","Masa sin accesorios; MTOM 1100 g. La cámara difiere de Dual."],
    ["DJI","Mavic 2 Enterprise Advanced","profesional","909",31,null,"Visible + térmica","Consultar fabricante","Ver etiqueta",EN+"mavic-2-enterprise-advanced/specs",EN+"mavic-2-enterprise-advanced","DJI Pilot","909 g sin accesorios; MTOM publicada 1100 g. No equivale al Mavic 2 Enterprise Dual."],
    ["DJI","Mavic 3 Enterprise (3E)","profesional","915",45,12,"20 MP · 4/3″","4K/30","C2 / comprobar variante",EN+"mavic-3-enterprise/specs",EN+"mavic-3-enterprise/downloads","DJI Pilot 2","Para la configuración C1 del fabricante: MTOM 899 g y hasta 36 min; consulta especificaciones y declaración."],
    ["DJI","Mavic 3 Thermal (3T)","profesional","920",45,12,"Visible + térmica","4K/30 visible","C2 / comprobar variante",EN+"mavic-3-enterprise/specs",EN+"mavic-3-enterprise/downloads","DJI Pilot 2","Para la configuración C1 del fabricante: MTOM 899 g y hasta 36 min; consulta especificaciones y declaración."],
    ["Autel","EVO Nano / Nano+","compacto","249",28,null,"Sensor según versión","Consultar fabricante","Ver etiqueta","https://shop.autelrobotics.com/pages/evo-nano-sereoes-specifications-aircraft-1","https://manuals.autelrobotics.com/?dir=/EVO%20Nano%20Series/Aircraft","Autel Sky","La cámara es diferente entre Nano y Nano+; manual común de la serie."],
    ["Autel","EVO Lite / Lite+","cámara","835",40,null,"Sensor según versión","Consultar fabricante","Ver etiqueta",AUT+"userfiles/files/2022/04/18/EVO%20Lite%20Series%20User%20Manual%20%20-%20EN.pdf",AUT,"Autel Sky","Consulta las especificaciones del modelo exacto; el manual de la serie incluye diferencias."],
    ["Potensic","ATOM","compacto","<249",32,null,"12 MP","4K","Ver etiqueta",POT+"atom.html",POT+"downloads.html","Potensic ATOM","Con estabilización mecánica de tres ejes."],
    ["Potensic","ATOM SE","compacto","<249",31,null,"12 MP","4K/30","Ver etiqueta",POT+"atom-se.html",POT+"downloads.html","PotensicPro / consultar soporte","Estabilización electrónica; consulta las aplicaciones compatibles actuales."],
    ["Potensic","ATOM 2","compacto","<249",32,10.56,"48 MP · 1/2″","4K/30","C0",POT+"atom-2-specs.html",POT+"downloads.html","Potensic Eve","Viento: 38 km/h publicados. El centro de descargas incluye manual y declaración UE en español."],
    ["HOVERAir","X1","protegido","125",11.5,7.9,"Consultar fabricante","Consultar fabricante","Ver etiqueta","https://eu.hoverair.com/es-es/products/hoverair-x1-self-flying-camera-combo?variant=49427494699293","https://hoverair.com/pages/x1-support","Hover X1","Peso con batería. Guía rápida y documentación de seguridad disponibles en español."]
  ];
  window.DCB_MODELOS=Object.freeze(rows.map((r,i)=>Object.freeze({id:"d"+(i+1),marca:r[0],modelo:r[1],tipo:r[2],peso:r[3],min:r[4],viento:r[5],camara:r[6],video:r[7],clase:r[8],fuente:r[9],manual:r[10],app:r[11],nota:r[12]})));
})();
