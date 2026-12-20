// Información pública; no contiene expedientes, socios ni credenciales.
export const sources = {
 aesa: "https://www.seguridadaerea.gob.es/es/ambitos/drones",
 enaire: "https://drones.enaire.es/",
 formacion: "https://www.seguridadaerea.gob.es/es/ambitos/drones/formacion-de-pilotos-a-distancia-de-uas-drones/formacion-de-pilotos-uas-drones-en-categoria-rabiertar",
 zonas: "https://www.seguridadaerea.gob.es/es/ambitos/drones/zonas-geograficas-de-uas",
 web: "https://droneroscostablanca.org/",
 actividades: "https://www.droneroscostablanca.org/actividades.html",
 contacto: "mailto:info@droneroscostablanca.org"
};
const rules = [
 {id:"socio", re:/hacerme socio|hazte socio|afiliar|inscribirme|alta de socio|asociarme/, text:"Puedes solicitar tu incorporación desde la sección «Hazte socio» de nuestra web oficial. La Junta confirmará las condiciones y el procedimiento vigentes.",links:["web","contacto"]},
 {id:"carnet",re:/carn[eé]|credencial|codigo qr|código qr/,text:"Estamos desarrollando el carné digital de socios con verificación de validez. El asistente no consulta todavía fichas individuales ni confirma pagos o altas.",links:["contacto"]},
 {id:"cuota",re:/cuota|descuento|ventajas|beneficio|pago|precio.*socio/,text:"Consulta las condiciones vigentes de la asociación y sus acuerdos confirmados. No puedo verificar tu cuota ni prometer descuentos pendientes de aprobación.",links:["web","contacto"]},
 {id:"quedadas",re:/quedada|pr[oó]xim[oa].*(evento|actividad)|calendario|excursi[oó]n/,text:"Consulta las actividades y convocatorias publicadas por Droneros Costa Blanca. No dispongo de un calendario en tiempo real; confirma fecha, lugar y condiciones antes de asistir.",links:["actividades","web"]},
 {id:"normas",re:/d[oó]nde.*volar|puedo.*volar|permitido|prohibido|restricci|zona.*vuelo|enaire|permiso|autorizaci|seguro|normativa|ley|altitud|altura|registro.*operador|espacio a[eé]reo|notam|categor[ií]a|licencia|aesa|easa|certificado|a1.?a3|\ba2\b|\bsts\b|examen|formaci[oó]n/,text:"Los requisitos dependen del dron, la operación, la ubicación y las restricciones vigentes. Consulta AESA para normativa y formación (el curso/examen A1/A3 de AESA es gratuito) y ENAIRE Drones para las zonas geográficas y alertas. No puedo confirmar que un vuelo concreto esté autorizado ni sustituir las comprobaciones oficiales.",links:["aesa","formacion","zonas","enaire"]},
 {id:"contacto",re:/contacto|contactar|correo|junta|presidente/,text:"Puedes contactar con Droneros Costa Blanca mediante su correo corporativo. No compartas DNI, credenciales ni datos de otros socios en este asistente.",links:["contacto","web"]},
 {id:"asociacion",re:/qu[ií]enes sois|qu[eé] es droneros|asociaci[oó]n|comunidad/,text:"Droneros Costa Blanca es una asociación sin ánimo de lucro de pilotos de drones que promueve el vuelo seguro y responsable, la formación, la divulgación tecnológica y la colaboración. ¡Volar nos une!",links:["web"]},
];
export function fallback(question){
 const rule=rules.find(r=>r.re.test(String(question||"").toLowerCase()));
 return rule ? {answer:rule.text,links:rule.links.map(key=>({label:key==="contacto"?"Contactar por correo":key==="web"?"Web oficial":key==="actividades"?"Actividades":key==="enaire"?"ENAIRE Drones":key==="formacion"?"Formación AESA":key==="zonas"?"Zonas geográficas AESA":"AESA",url:sources[key]})),mode:"guia",id:rule.id} : {answer:"No tengo una respuesta verificada para esa consulta. Puedes consultar la web de la asociación o contactar con la Junta. Para cuestiones de vuelo y normativa, consulta las fuentes oficiales.",links:[{label:"AESA",url:sources.aesa},{label:"Web oficial",url:sources.web},{label:"Contactar",url:sources.contacto}],mode:"respaldo",id:"unknown"};
}
